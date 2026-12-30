"""Run isolated Didala browser regressions against the current local preview."""
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime
import json
import os
from pathlib import Path
import runpy
import shutil
import signal
import subprocess
import sys
from threading import Thread
from time import monotonic

ROOT = Path(__file__).resolve().parents[1]
TESTS = ROOT / "tests"
RESULTS = ROOT / "test-results" / "didala"
ENTRY = "stock-default-didala-ground.browser.mjs"
ROUTES = "touch jump air-j air-u air-dash throws throws-keyboard guard bisha left mirror direction grants bomb up-u down-u".split()
MISSING = {
    "missing-air-j": "stock-didala-air-j/actor.png",
    "missing-air-u": "stock-didala-air-u/actor.png",
    "missing-throw": "stock-didala-throw2/sound-279.wav",
    "missing-bisha": "stock-didala-bisha/actor.png",
    "missing-bisha-sound": "stock-didala-bisha/sound-338.wav",
}


def cases():
    suite = {name: (ENTRY, {"BVN_DIDALA_GROUND_ROUTE": name}) for name in ROUTES}
    for name, path in MISSING.items():
        suite[name] = (ENTRY, {"BVN_DIDALA_GROUND_MISSING": path})
    for file in sorted(TESTS.glob("*didala*.browser.mjs")):
        if file.name != ENTRY:
            suite[file.name.removesuffix(".browser.mjs")] = (file.name, {})
    return suite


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


def wait_for_case(proc, log, timeout=120):
    try:
        return proc.wait(timeout=timeout)
    except subprocess.TimeoutExpired:
        print(f"场景运行超过 {timeout} 秒", file=log)
        # Playwright handles SIGINT by closing its detached browser. A second
        # interrupt forces cleanup if the renderer no longer responds.
        for _ in range(2):
            proc.send_signal(signal.SIGINT)
            try:
                proc.wait(timeout=5)
                return 124
            except subprocess.TimeoutExpired:
                continue
        proc.kill()
        proc.wait()
        return 124


def run_case(name, spec, env, folder, attempt):
    file, options = spec
    output = folder / name / str(attempt)
    output.mkdir(parents=True)
    capture = str(output / ("capture" if name in ("touch", "throws", "throws-keyboard", "guard", "bisha") else "capture.png"))
    start = monotonic()
    with (output / "run.log").open("w") as log:
        with subprocess.Popen(
            ["node", file], cwd=TESTS, stdout=log, stderr=subprocess.STDOUT,
            env={**env, **options, "BVN_CAPTURE": capture, "BVN_DIDALA_SHOT": capture,
                 "BVN_EVIDENCE_DIR": str(output)},
        ) as proc:
            status = wait_for_case(proc, log)
    return {"case": name, "attempt": attempt, "exit": status, "seconds": round(monotonic() - start, 2),
            "replay": f"make test-didala CASE={name}"}


def main():
    suite = cases()
    choice = os.environ.get("CASE", "all")
    if choice == "list":
        print(*suite, sep="\n")
        return 0
    names = list(suite) if choice == "all" else list(dict.fromkeys(choice.split(",")))
    unknown = set(names) - suite.keys()
    if unknown:
        sys.exit(f"未知场景 {sorted(unknown)}，使用 make test-didala CASE=list 查看")
    try:
        repeat = int(os.environ.get("REPEAT", "1"))
        if repeat < 1:
            raise ValueError
    except ValueError:
        sys.exit("REPEAT 必须为正整数")
    env = environment()
    folder = RESULTS / datetime.now().strftime("%Y%m%d-%H%M%S-%f")
    folder.mkdir(parents=True)
    print(f"共 {len(names)*repeat} 项，结果保存在 {folder}", flush=True)
    preview = runpy.run_path(str(ROOT / "tools/serve-preview.py"))

    class Handler(preview["PreviewHandler"]):
        art_root = ROOT / "assets"

        def log_message(self, *args):
            pass  # Browser cases record their own network failures.

    rows = []
    with preview["PreviewServer"](("127.0.0.1", 0), Handler) as server:
        env["BVN_PREVIEW_URL"] = f"http://127.0.0.1:{server.server_port}/html5/"
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        pool = ThreadPoolExecutor(max_workers=min(2, len(names)))
        try:
            tasks = [pool.submit(run_case, name, suite[name], env, folder, attempt)
                     for attempt in range(1, repeat + 1) for name in names]
            for future in as_completed(tasks):
                row = future.result()
                rows.append(row)
                label = "失败" if row["exit"] else "通过"
                print(f"[{len(rows)}/{len(tasks)}] {label} {row['case']}/{row['attempt']} {row['seconds']}s", flush=True)
                if row["exit"]:
                    print(f"  复现命令  {row['replay']}", flush=True)
        finally:
            pool.shutdown(cancel_futures=True)
            server.shutdown()
            thread.join()
    failed = sorted({r["case"] for r in rows if r["exit"]})
    report = {"failed": failed, "results": rows}
    (folder / "report.json").write_text(json.dumps(report, indent=2) + "\n")
    print(f"通过 {sum(r['exit'] == 0 for r in rows)}/{len(rows)}")
    if failed:
        print("重跑失败项  make test-didala CASE=" + ",".join(failed))
    return int(bool(failed))


if __name__ == "__main__":
    sys.exit(main())
