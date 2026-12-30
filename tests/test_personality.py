import json
import unittest

from personality import PUBLIC, generate


class PersonalityTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = generate()

    def test_export_is_reproducible(self):
        self.assertEqual(self.data, json.loads((PUBLIC / "personality_echoes.json").read_text()))

    def test_roster_and_evidence_scope(self):
        data = self.data
        self.assertEqual(len(data["people"]), 50)
        self.assertEqual([len(p) for p in data["roster"].values()], [7, 12, 12, 9, 14, 15, 18])
        profiles = {(p["id"], p["scope"]): p for p in data["profiles"]}
        self.assertEqual(len(profiles), 138)
        for scope, members in data["roster"].items():
            for character in members:
                self.assertIn((character, scope), profiles)
                self.assertIn((character, scope[:scope.index("-")]), profiles)
        for p in profiles.values():
            for i in p["evidence"]:
                evidence = data["evidence"][i]
                self.assertEqual(evidence["id"], p["id"])
                self.assertTrue(evidence["episode"].startswith(p["scope"] + "-"))
            for key, observation in p["axes"].items():
                self.assertTrue(set(observation["evidence"]) <= set(p["evidence"]))
                self.assertTrue(all(key in data["evidence"][i]["signals"] for i in observation["evidence"]))

    def test_comparison_gates(self):
        profiles = self.data["profiles"]
        for result in self.data["comparisons"]:
            a, b = (profiles[result[k]] for k in ("a", "b"))
            self.assertGreaterEqual(min(len(a["evidence"]), len(b["evidence"])), 2)
            self.assertGreaterEqual(len(result["sharedAxes"]), 3)
            self.assertTrue(0 <= result["similarity"] <= 1)
            if a["id"] == b["id"]:
                self.assertFalse(set(a["evidence"]) & set(b["evidence"]))
            self.assertLessEqual(*result["leaveOneEligible"])
