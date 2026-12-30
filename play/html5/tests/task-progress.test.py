from pathlib import Path
import runpy
import unittest

progress = runpy.run_path(str(Path(__file__).resolve().parents[1] / "tools/task-progress.py"))
classify = progress["classify"]


class TaskProgressTest(unittest.TestCase):
    def test_partial_evidence_does_not_close_ticket(self):
        text = "**状态：** 普通范围已实测，整票仍部分验证\n## 验收\n- [x] 普通动作\n- [ ] 其余动作"
        self.assertEqual(classify(text), "进行中")

    def test_only_acceptance_section_counts(self):
        text = "**状态：** 已验证\n## 验收\n- [x] 操作\n## 后续\n- [ ] 下一票"
        self.assertEqual(classify(text), "已验收")
        with self.assertRaisesRegex(ValueError, "未勾齐"):
            classify(text.replace("[x]", "[ ]"))

    def test_unknown_status_or_missing_checklist_is_reported(self):
        for text in ("**状态：** 已验证", "**状态：** 完成度未知\n## 验收\n- [x] 检查"):
            with self.assertRaises(ValueError):
                classify(text)

    def test_index_matches_task_files(self):
        progress["summarize"](progress["PLAN"])


if __name__ == "__main__":
    unittest.main()
