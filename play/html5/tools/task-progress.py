"""Summarize the v1.2 checklist without changing task records."""
import csv
import re
from collections import Counter, defaultdict
from pathlib import Path

PLAN = Path(__file__).resolve().parents[1] / "BVN-3.3-独立任务与依赖-v1.2"
DONE = "已验收"
PARTIAL = "进行中"
TODO = "待做"


def classify(text):
    status = re.search(r"^\*\*状态：\*\*[ \t]*([^\n]+)", text, re.M)
    acceptance = text.partition("## 验收\n")[2].split("\n## ", 1)[0]
    checks = re.findall(r"^- \[([ xX])\] ", acceptance, re.M)
    if not status or not checks:
        raise ValueError("缺少状态或验收项")
    label = status[1]
    if label.startswith(("进行中", "部分")) or "部分验证" in label:
        return PARTIAL
    if re.match(r"^(已验证|已完成|完成|已实机验收)(?:[（(：，。 ]|$)", label):
        if " " in checks:
            raise ValueError("已完成但验收项未勾齐")
        return DONE
    if label.startswith("待做") and all(c == " " for c in checks):
        return TODO
    raise ValueError(f"无法确认状态或勾选有冲突：{label}")


def summarize(plan):
    files = set((plan / "issues").glob("*.md"))
    counts = defaultdict(Counter)
    seen = set()
    with (plan / "tickets.csv").open(encoding="utf-8-sig", newline="") as stream:
        for row in csv.DictReader(stream):
            key = row["任务ID"]
            path = plan / "issues" / f'{int(row["顺序"]):03}-{key.lower()}.md'
            if key in seen or path not in files:
                raise ValueError(f"重复任务或缺少任务文件：{key}")
            seen.add(key)
            files.remove(path)
            text = path.read_text(encoding="utf-8")
            if not text.startswith(f"# {key}："):
                raise ValueError(f"任务编号不匹配：{path}")
            try:
                counts[row["分类"]][classify(text)] += 1
            except ValueError as error:
                raise ValueError(f"{key}：{error}") from error
    if files or not seen:
        raise ValueError(f"清单为空或存在未登记文件：{sorted(files)}")
    return counts


if __name__ == "__main__":
    groups = summarize(PLAN)
    total = sum(groups.values(), Counter())
    for name, count in [*groups.items(), ("合计", total)]:
        print(f"{name}  已验收 {count[DONE]}/{count.total()}（{count[DONE]/count.total():.1%}）"
              f"  进行中 {count[PARTIAL]}  待做 {count[TODO]}")
