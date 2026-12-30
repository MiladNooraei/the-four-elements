import json
import unittest

from personality import PUBLIC
from personality_final import DIMENSIONS, generate, match_quiz, questions, split


class PersonalityFinalTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = generate()

    def test_reproducible_and_preserves_coverage(self):
        data = self.data
        base = json.loads((PUBLIC / "personality_profiles_v2.json").read_text())
        encoded = json.dumps(data, ensure_ascii=False, separators=(",", ":"), allow_nan=False) + "\n"
        self.assertTrue(encoded == (PUBLIC / "personality_final.json").read_text())
        self.assertEqual(data["roster"], base["roster"])
        self.assertEqual(len(data["profiles"]), 138)
        self.assertEqual(len(data["people"]), 50)
        self.assertEqual(len(data["evidence"]), 282)
        for before, after in zip(base["evidence"], data["evidence"][:271]):
            for field in ("character", "episode", "action", "episodeSource"):
                self.assertEqual(before[field], after[field])

    def test_review_and_comparisons(self):
        data = self.data
        self.assertEqual(len(data["recodingAudit"]), 42)
        self.assertEqual(len({r["index"] for r in data["recodingAudit"]}), 42)
        for i, j, n, *scores in data["pairs"]:
            self.assertLess(i, j)
            a,b = data["profiles"][i], data["profiles"][j]
            self.assertEqual(n, len(a["axes"].keys() & b["axes"].keys()))
            self.assertGreaterEqual(n, 4)
            self.assertTrue(all(s is None or 0 <= s <= 1 for s in scores))
        self.assertGreaterEqual(len({i for r in data["reviewedParallels"] for i in r["profiles"]}), 15)

    def test_global_held_out_has_no_shared_episodes(self):
        for parity in (0, 1):
            reference, cases = split(self.data["profiles"], self.data["evidence"], parity)
            seen, withheld = [
                {self.data["evidence"][i]["episode"] for p in profiles for i in p["observations"]}
                for profiles in (reference, cases)
            ]
            self.assertFalse(seen & withheld)

    def test_quiz_abstains_without_support(self):
        items = questions()
        self.assertEqual(len(items), 14)
        self.assertTrue({q["axis"] for q in items} <= DIMENSIONS.keys())
        candidates = self.data["profiles"]
        self.assertEqual(match_quiz({}, items, candidates)["status"], "more_evidence_needed")
        self.assertEqual(match_quiz({q["id"]: 0 for q in items}, items, candidates)["results"], [])
        for answer in (-1, 1):
            result = match_quiz({q["id"]: answer for q in items}, items, candidates, ledger=self.data["evidence"])
            self.assertLessEqual(len(result["results"]), 3)
            for p in result["results"]:
                for entry in p["evidence"]:
                    self.assertEqual(self.data["evidence"][entry["index"]]["character"], p["character"])
