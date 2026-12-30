#!/usr/bin/env python3
"""Run registered browser cases against an isolated local preview (Linux/macOS)."""
import argparse
from concurrent.futures import ThreadPoolExecutor, as_completed
from contextlib import contextmanager
from datetime import datetime
import fcntl
import json
import os
from pathlib import Path
import runpy
import shutil
import signal
import subprocess
import sys
from threading import Event, Thread
from time import monotonic

from character_cases import SUITES, cases, select

ROOT = Path(__file__).resolve().parents[1]
TESTS = ROOT / "tests"
RESULTS = ROOT / "test-results"
LOCK = Path("/tmp/bvn-full-browser.lock")


def environment():
    env = {k: v for k, v in os.environ.items() if not k.startswith("BVN_")}
    if not shutil.which("node") or subprocess.run(
        ["node", "-e", "require('playwright')"], cwd=TESTS, stderr=subprocess.DEVNULL
    ).returncode:
        sys.exit("请安装 Node.js 22 并运行 npm ci --prefix play/html5/tests")
    chrome = Path("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")
    if not env.get("CHROMIUM_PATH"):
        path = str(chrome) if chrome.is_file() else shutil.which("chromium") or shutil.which("google-chrome")
        if path:
            env["CHROMIUM_PATH"] = path
        else:
            env.pop("CHROMIUM_PATH", None)  # Playwright's bundled browser
    if "CHROMIUM_PATH" in env and not os.access(env["CHROMIUM_PATH"], os.X_OK):
        sys.exit("CHROMIUM_PATH 必须指向可执行的浏览器文件")
    return env


def positive(name, raw, maximum=None):
    try:
        value = int(raw)
    except (TypeError, ValueError):
        raise ValueError(f"{name} 必须为整数") from None
    if value < 1 or (maximum and value > maximum):
        raise ValueError(f"{name} 必须在 1..{maximum} 之间" if maximum else f"{name} 必须为正整数")
    return value


@contextmanager
def browser_slot(lock=LOCK):
    # Same lock used by other BVN tools/worktrees. Never unlink a flock file.
    with lock.open("a") as handle:
        try:
            fcntl.flock(handle, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            print("等待其他浏览器回归完成…", flush=True)
            fcntl.flock(handle, fcntl.LOCK_EX)
        yield


@contextmanager
def preview_url():
    preview = runpy.run_path(str(ROOT / "tools/serve-preview.py"))

    class Handler(preview["PreviewHandler"]):
        # Hundreds of small signed assets are read from localhost; do not hold
        # their HTTP/1.1 bodies behind TCP delayed ACKs during cold launch.
        disable_nagle_algorithm = True
        art_root = ROOT / "assets"

        def log_message(self, *args):
            pass  # Browser cases record their own network failures.

    with preview["PreviewServer"](("127.0.0.1", 0), Handler) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            yield f"http://127.0.0.1:{server.server_port}/html5/"
        finally:
            server.shutdown()
            thread.join()


def wait_for_case(proc, log, timeout, stop):
    deadline = monotonic() + timeout
    while not stop.is_set() and monotonic() < deadline:
        try:
            return proc.wait(timeout=max(.01, min(.25, deadline - monotonic())))
        except subprocess.TimeoutExpired:
            pass
    status = 130 if stop.is_set() else 124
    print("运行取消" if status == 130 else f"场景运行超过 {timeout} 秒", file=log, flush=True)
    # Playwright handles SIGINT by closing its detached browser. A second
    # interrupt forces cleanup if the renderer no longer responds.
    for _ in range(2):
        proc.send_signal(signal.SIGINT)
        try:
            proc.wait(timeout=5)
            return status
        except subprocess.TimeoutExpired:
            pass
    try:
        os.killpg(proc.pid, signal.SIGKILL)
    except ProcessLookupError:
        pass
    proc.wait()
    return status


def run_case(character, name, spec, env, folder, attempt, timeout, stop, replay):
    output = folder / name / str(attempt)
    output.mkdir(parents=True)
    capture = str(output / ("capture" if spec.capture_dir else "capture.png"))
    start = monotonic()
    with (output / "run.log").open("w") as log:
        try:
            with subprocess.Popen(
                ["node", spec.script], cwd=TESTS, stdout=log, stderr=subprocess.STDOUT, start_new_session=True,
                env={**env, **spec.env, "BVN_CAPTURE": capture, SUITES[character].shot_env: capture,
                     "BVN_EVIDENCE_DIR": str(output)},
            ) as proc:
                status = wait_for_case(proc, log, timeout, stop)
        except OSError as err:
            print(err, file=log)
            status = 1
    return {"case": name, "attempt": attempt, "exit": status, "seconds": round(monotonic() - start, 2),
            "script": spec.script, "env": spec.env, "log": str((output / "run.log").relative_to(folder)),
            "replay": f"{replay} CASE={name} TIMEOUT={timeout}"}


def main(legacy=False, argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    if not legacy:
        parser.add_argument("--character", default=os.environ.get("CHARACTER", "list"),
                            help="角色 ID；list 列出角色")
    parser.add_argument("--case", default=os.environ.get("CASE", "all"), help="list、all 或逗号分隔的场景")
    parser.add_argument("--repeat", default=os.environ.get("REPEAT", 1))
    parser.add_argument("--jobs", default=os.environ.get("JOBS", 2 if legacy else 1), help="1 或 2")
    parser.add_argument("--timeout", default=os.environ.get("TIMEOUT", 120), help="每个场景的超时秒数")
    parser.add_argument("--report-dir", type=Path, help="新的结果目录（不覆盖已有结果）")
    args = parser.parse_args(argv)
    character = "didala" if legacy else args.character
    if character == "list":
        print(*SUITES, sep="\n")
        return 0
    if character not in SUITES:
        sys.exit(f"未知角色 {character!r}，使用 CHARACTER=list 查看")
    replay = "make test-didala" if legacy else f"make test-character CHARACTER={character}"
    try:
        suite = cases(character, TESTS)
        choice = args.case
        if choice == "list":
            print(*suite, sep="\n")
            return 0
        names = select(choice, suite)
        repeat = positive("REPEAT", args.repeat)
        jobs = min(len(names), positive("JOBS", args.jobs, 2))
        timeout = positive("TIMEOUT", args.timeout)
    except ValueError as err:
        sys.exit(str(err))

    env = environment()
    folder = (args.report_dir or (RESULTS / character / datetime.now().strftime("%Y%m%d-%H%M%S-%f"))).resolve()
    try:
        folder.mkdir(parents=True)
    except FileExistsError:
        sys.exit(f"结果目录已存在，不覆盖：{folder}")
    print(f"共 {len(names)*repeat} 项，结果保存在 {folder}", flush=True)
    stop = Event()
    rows = []
    with browser_slot(), preview_url() as url, ThreadPoolExecutor(max_workers=jobs) as pool:
        env["BVN_PREVIEW_URL"] = url
        tasks = [pool.submit(run_case, character, name, suite[name], env, folder, attempt, timeout, stop, replay)
                 for attempt in range(1, repeat + 1) for name in names]
        try:
            for future in as_completed(tasks):
                row = future.result()
                rows.append(row)
                label = "失败" if row["exit"] else "通过"
                print(f"[{len(rows)}/{len(tasks)}] {label} {row['case']}/{row['attempt']} {row['seconds']}s", flush=True)
                if row["exit"]:
                    print(f"  复现命令  {row['replay']}", flush=True)
        except KeyboardInterrupt:
            stop.set()
            for task in tasks:
                task.cancel()
        finally:
            pool.shutdown(cancel_futures=True)
    rows = [task.result() for task in tasks if not task.cancelled()]
    failed = sorted({r["case"] for r in rows if r["exit"]})
    report = {"character": character, "failed": failed, "interrupted": stop.is_set(),
              "planned": len(tasks), "results": rows}
    (folder / "report.json").write_text(json.dumps(report, indent=2) + "\n")
    print(f"通过 {sum(r['exit'] == 0 for r in rows)}/{len(tasks)}")
    if failed:
        print(f"重跑失败项  {replay} CASE=" + ",".join(failed))
    return 130 if stop.is_set() else int(bool(failed))


if __name__ == "__main__":
    sys.exit(main())
