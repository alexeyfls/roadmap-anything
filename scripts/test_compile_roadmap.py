"""End-to-end checks for the public CLI using disposable sibling roadmaps."""

import json
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CLI = ROOT / "scripts" / "roadmap.mjs"


def save(path, value):
    path.write_text(json.dumps(value), encoding="utf-8")


def load(path):
    return json.loads(path.read_text(encoding="utf-8"))


class AuthoringTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.parent = Path(temp.name)
        self.folder = self.parent / "plan"
        self.folder.mkdir()
        self.output = self.folder / "roadmap.json"
        self.draft = self.folder / "draft.json"
        self.brief = {
            "schemaVersion": 1,
            "goal": {"type": "skill", "outcome": "Read kana"},
            "start": {"background": "Beginner"},
            "time": {"hoursPerWeek": 3, "days": {"mon": 3}, "when": {"mon": "At home"}},
            "output": {"type": "page", "theme": {"preset": "precision", "mode": "dark"}},
            "language": "en",
        }
        self.topic = {
            "id": "kana",
            "kind": "build",
            "title": "Kana cards",
            "hours": 4,
            "what": "Build a deck.",
            "why": "Practise daily.",
            "steps": ["Write 46 cards."],
            "done": "Read all cards aloud.",
            "resources": ["guide"],
        }
        self.plan = {
            "title": "Kana",
            "key": "kana",
            "tracks": [{"id": "core", "kind": "main", "name": "Core"}],
            "phases": [
                {
                    "id": "a",
                    "track": "core",
                    "label": "Core 1",
                    "title": "Kana",
                    "summary": "Read kana.",
                    "definitionOfDone": ["Can you read every card?"],
                    "topics": [self.topic],
                }
            ],
        }
        self.registry = {"guide": {"title": "Guide", "url": "https://example.org/guide"}}
        save(self.folder / "brief.json", self.brief)
        save(self.folder / "resources.json", self.registry)
        save(self.draft, self.plan)

    def cli(self, cmd, *args, folder=None, error=None):
        result = subprocess.run(["node", CLI, cmd, folder or self.folder, *args], capture_output=True, text=True)
        self.assertEqual(result.returncode, 1 if error else 0, result.stderr)
        if error:
            self.assertIn(error, result.stderr)
            self.assertNotIn("Traceback", result.stderr)
        elif "--quiet" in args or "--batch" in args:
            self.assertEqual(result.stdout + result.stderr, "")
        return result.stdout

    def test_compile_and_inspect(self):
        self.cli("compile", "--quiet")
        plan = load(self.output)
        self.assertEqual(plan["learner"]["outcome"], "Read kana")
        self.assertEqual(plan["theme"], self.brief["output"]["theme"])
        self.assertEqual(plan["schedule"]["when"], self.brief["time"]["when"])
        self.assertEqual(json.loads(self.cli("inspect", "--week")), plan["schedule"]["week"])
        self.assertIn("months", plan["phases"][0])
        self.assertEqual(plan["topics"][0]["resources"], [self.registry["guide"]])
        self.assertEqual(plan["topics"][0]["doneWhen"], self.topic["done"])
        self.assertEqual(json.loads(self.cli("inspect")), [["a", "core", "Kana", ["kana"]]])
        self.assertEqual(json.loads(self.cli("inspect", "--topic", "kana")), plan["topics"][0])
        self.assertEqual(json.loads(self.cli("inspect", "--phase", "a"))["topics"], plan["topics"])
        self.assertEqual(json.loads(self.cli("inspect", "--registry")), {"guide": "Guide"})
        self.cli("inspect", "--topic", "unknown", error="unknown topic")
        self.cli("check", "--quiet")
        self.assertEqual(load(self.output), plan)

    def test_documented_example(self):
        for name, filename in [("draft", "draft.json"), ("intake", "brief.json")]:
            doc = (ROOT / "references" / f"{name}.md").read_text(encoding="utf-8")
            save(self.folder / filename, json.loads(doc.split("```json")[1].split("```")[0]))
        self.cli("compile", "--quiet")
        self.assertEqual(load(self.output)["topics"][1]["prerequisites"], ["cards"])

    def test_custom_week_and_brief(self):
        week = {"mon": [{"lane": "main", "hours": 3, "label": "My lab"}]}
        self.plan["schedule"] = {"week": week}
        self.brief.update(language="ja", deadline="2027-05-01")
        self.brief["time"].update(startDate="2027-01-04", breaks=[{"from": "2027-01-11", "to": "2027-01-17"}])
        save(self.draft, self.plan)
        save(self.folder / "brief.json", self.brief)
        self.cli("compile", "--quiet")
        result = load(self.output)
        self.assertEqual(result["language"], "ja")
        self.assertEqual(result["schedule"]["week"], week)
        self.assertNotIn("hoursPerDay", result["schedule"])
        self.assertEqual(result["schedule"]["breaks"], self.brief["time"]["breaks"])
        self.assertEqual(result["learner"]["deadline"], self.brief["deadline"])
        result["phases"][0]["months"] = [2, 3]
        save(self.output, result)
        self.cli("check", "--keep-months", "--quiet")
        self.assertEqual(load(self.output)["phases"][0]["months"], [2, 3])
        week["mon"][0]["hours"] = 2
        save(self.draft, self.plan)
        self.cli("compile", "--batch", error="differs from brief")

    def test_reuse(self):
        other = self.parent / "other"
        shutil.copytree(ROOT / "examples" / "japanese-n4", other)
        save(other / "resources.json", self.registry)
        self.topic["resources"] = [{"ref": "other/guide", "note": "Page 1"}]
        topics = self.plan["phases"][0]["topics"]
        topics.extend(
            ["other/hira", {"from": "other/hira", "id": "again", "hours": 2, "needs": ["hira"], "recall": None}]
        )
        save(self.draft, self.plan)
        self.cli("check", "--quiet")
        first, hira, again = load(self.output)["topics"]
        self.assertEqual(first["resources"][0]["note"], "Page 1")
        self.assertEqual(hira, {**load(other / "roadmap.json")["topics"][0], "phase": "a"})
        self.assertNotIn("recall", again)
        self.assertEqual(again["prerequisites"], ["hira"])
        self.assertEqual(again["hours"], 2)
        for ref, message in [("other/missing", "unknown source"), ("../secret", "sibling-folder")]:
            topics[-1] = ref
            save(self.draft, self.plan)
            self.cli("compile", error=message)

    def test_partial_and_failed_writes(self):
        self.cli("compile", "--batch")
        self.assertFalse(self.output.exists())
        self.cli("compile")
        before = self.output.read_bytes()
        self.topic["needs"] = ["later"]
        self.plan["phases"].append({**self.plan["phases"][0], "id": "b", "topics": []})
        save(self.draft, self.plan)
        self.cli("compile", "--batch")
        self.cli("check", "--quiet", error="unknown topic")
        self.cli("page", error="has no topics")
        self.topic["needs"] = ["kana"]
        save(self.draft, self.plan)
        self.cli("compile", "--batch", error="lists itself")
        self.topic["resources"] = ["missing"]
        save(self.draft, self.plan)
        self.cli("compile", error="unknown resource")
        self.draft.write_text('{"title":"a","title":"b"}', encoding="utf-8")
        self.cli("compile", error="duplicate JSON key")
        self.assertEqual(self.output.read_bytes(), before)

    def test_verification(self):
        self.topic["resources"].append({"ref": "guide", "note": "Part 2"})
        save(self.draft, self.plan)
        pending = self.cli("verify")
        key, url, titles = json.loads(pending)
        self.assertEqual(titles, ["Guide"])
        self.assertEqual(json.loads(self.cli("inspect", "--resources")), [[url, titles]])
        self.cli("verify", "--confirm", key, "wrong", error="unknown confirmation")
        self.assertEqual(self.cli("verify"), pending)
        self.assertEqual(self.cli("verify", "--confirm", key), "")
        other = self.parent / "other"
        shutil.copytree(self.folder, other)
        self.assertEqual(self.cli("verify", folder=other), "")
        self.assertEqual(self.cli("verify", "--refresh"), pending)
        self.registry["guide"]["title"] = "Changed"
        save(self.folder / "resources.json", self.registry)
        self.assertNotEqual(json.loads(self.cli("verify"))[0], key)
        save(self.parent / ".roadmap-verified.json", {key: 0})
        self.assertEqual(self.cli("verify", folder=other), pending)

    def test_project_recompiles_without_shipping_authoring_files(self):
        project = self.parent / "site"
        self.cli("project", self.folder, "--hosting", "none", folder=project)
        dest = project / "roadmaps" / "plan"
        self.assertEqual({p.name for p in dest.iterdir()}, {"brief.json", "roadmap.json"})
        self.assertEqual(load(dest / "roadmap.json")["topics"], load(self.output)["topics"])
        self.topic["hours"] = 6
        save(self.draft, self.plan)
        self.cli("project", self.folder, "--hosting", "none", folder=project)
        self.assertEqual(load(dest / "roadmap.json")["topics"][0]["hours"], 6)

    def test_standalone_replans_once_and_preserves_project_files(self):
        folder = self.parent / "standalone"
        folder.mkdir()
        source = folder / "roadmap.json"
        data = load(ROOT / "examples/japanese-n4/roadmap.json")
        expected = [phase.pop("months") for phase in data["phases"]]
        data["schedule"].pop("week")
        save(source, data)
        self.cli("check", "--batch", folder=folder)
        self.assertEqual(load(source), data)
        self.cli("check", "--quiet", folder=source)
        self.assertEqual([phase["months"] for phase in load(source)["phases"]], expected)
        modified = source.stat().st_mtime_ns
        site = self.parent / "site"
        self.cli("project", folder, folder=site)
        self.assertEqual(modified, source.stat().st_mtime_ns)
        dest = site / "roadmaps" / folder.name
        note = dest / "notes.txt"
        note.write_text("keep", encoding="utf-8")
        self.cli("project", dest, folder=site)
        self.assertEqual(note.read_text(encoding="utf-8"), "keep")
        self.assertEqual(load(dest / source.name)["topics"], data["topics"])

    def test_quiet_legacy_and_brief(self):
        self.topic.pop("resources")
        save(self.draft, self.plan)
        self.cli("compile", "--quiet")
        self.draft.unlink()
        self.cli("check", "--quiet")
        self.assertIn("core hours", self.cli("check"))
        self.output.unlink()
        self.cli("check", "--quiet")
        save(self.folder / "brief.json", {})
        self.cli("check", "--quiet", error="missing required field")


if __name__ == "__main__":
    unittest.main()
