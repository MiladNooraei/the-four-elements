import json
import unittest

from personality import PUBLIC, ROOT
from personality_quiz import compare, eligible_profiles, generate as quiz
from personality_v2 import DIMENSIONS, generate


class PersonalityV2Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = generate()
        cls.quiz = quiz(cls.data["profiles"], cls.data["evidence"])

    def test_reproducibility(self):
        for name, data in (("personality_profiles_v2.json", self.data), ("personality_quiz.json", self.quiz)):
            self.assertEqual(json.loads(json.dumps(data)), json.loads((PUBLIC / name).read_text()))

    def test_coverage_and_book_boundaries(self):
        d = self.data
        profiles = {(p["character"], p["scope"]): p for p in d["profiles"]}
        self.assertEqual(len(profiles), 138)
        self.assertEqual(len(d["people"]), 50)
        self.assertEqual(len(d["evidence"]), 271)
        for scope, ids in d["roster"].items():
            for cid in ids:
                self.assertIn((cid, scope), profiles)
                self.assertGreaterEqual(profiles[cid, scope]["episodeCount"], 2)
        chapters = {r["id"]: r for r in json.loads((ROOT / "frontend/src/books/chapters.json").read_text())}
        for profile in profiles.values():
            for idx in profile["observations"]:
                row = d["evidence"][idx]
                self.assertEqual(row["character"], profile["character"])
                self.assertTrue(row["episode"].startswith(profile["scope"] + "-"))
                self.assertEqual(row["episodeSource"], chapters[row["episode"]]["source"])
            for key, axis in profile["axes"].items():
                self.assertIn(key, DIMENSIONS)
                self.assertTrue(-1 <= axis["value"] <= 1)
                self.assertTrue(set(axis["observations"]) <= set(profile["observations"]))
                rows = [d["evidence"][i] for i in axis["observations"]]
                self.assertEqual(axis["episodes"], len({r["episode"] for r in rows}))
                self.assertEqual(axis["mixed"], len({r["signals"][key] for r in rows}) > 1)

    def test_pair_gates_and_explanations(self):
        d = self.data
        for pair in d["pairs"]:
            a, b = [d["profiles"][pair[key]] for key in ("a", "b")]
            shared = a["axes"].keys() & b["axes"].keys()
            self.assertEqual(pair["axisCount"], len(shared))
            self.assertGreaterEqual(len(shared), 3)
            self.assertLessEqual(pair["omissionsUsable"], pair["omissions"])
            if a["character"] == b["character"]:
                self.assertFalse(set(a["observations"]) & set(b["observations"]))
        explanation_ids = set(map(int, d["explanations"]))
        self.assertEqual(explanation_ids, {i for g in d["candidateGroups"] for i in g["band"]})
        for idx, explanation in d["explanations"].items():
            pair = d["pairs"][int(idx)]
            for entry in explanation["shared"] + explanation["differences"]:
                for key, evidence_idx in zip(("a", "b"), entry["observations"]):
                    p = d["profiles"][pair[key]]
                    self.assertIn(evidence_idx, p["axes"][entry["axis"]]["observations"])
        relevant = {d["profiles"][i]["character"] for p in d["reviewedParallels"] for i in p["profiles"]}
        self.assertGreaterEqual(len(relevant), 15)

    def test_quiz_contract(self):
        questions = self.quiz["questions"]
        self.assertEqual(len(questions), 30)
        for axis in DIMENSIONS:
            self.assertEqual(sum(q["axis"] == axis for q in questions), 2)
        for q in questions:
            self.assertEqual({o["value"] for o in q["options"]}, {-1, 1})
        self.assertEqual(compare({}, questions, eligible_profiles(self.data["profiles"])), [])
        self.assertLess(self.quiz["disjointEpisodeCheck"]["sourceInBand"], self.quiz["diagnostics"]["sourceInBand"])
