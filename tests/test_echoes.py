import csv
import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class EchoesTests(unittest.TestCase):
    def test_export_contract(self):
        path = ROOT / "data/public/echoes.json"
        self.assertLess(path.stat().st_size, 65_000)
        data = json.loads(path.read_text())
        with (ROOT / "data/processed/episodes.csv").open() as stream:
            episodes = {r["episode_id"] for r in csv.DictReader(stream)}
        self.assertEqual(set(data["episodes"]), episodes)
        self.assertEqual(set(data["neighbors"]), episodes)
        self.assertEqual(sum(b["episodes"] for b in data["books"].values()), 113)
        self.assertEqual(len(data["books"]), 7)
        self.assertEqual(sum(e["words"] for e in data["episodes"].values()), 225212)
        for entry in data["episodes"].values():
            self.assertEqual(sum(entry["source_rows"].values()), entry["rows"])
            self.assertLessEqual(entry["mapped_words"], entry["words"])
            self.assertTrue(0 <= entry["top_three_share"] <= 1)
        for e, links in data["neighbors"].items():
            self.assertLessEqual(len(links), 3)
            for link in links:
                self.assertEqual(set(link), {"episode", "variants", "cosine"})
                self.assertIn(link["episode"], episodes)
                self.assertNotEqual(e.split("-")[0], link["episode"].split("-")[0])
                self.assertIn(link["variants"], (3, 4))
        profiles = json.loads((ROOT / "frontend/src/characters/hall.json").read_text())["people"]
        self.assertLessEqual(set(data["voices"]), {p["id"] for p in profiles})
        self.assertEqual(data["affect"]["status"], "withheld")

        def assert_aggregate_values(value):
            if isinstance(value, dict):
                for item in value.values():
                    assert_aggregate_values(item)
            elif isinstance(value, list):
                for item in value:
                    assert_aggregate_values(item)
            elif isinstance(value, str):
                self.assertTrue(value in episodes or value == "withheld", value)

        assert_aggregate_values(data)
