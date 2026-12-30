"""Validate the standalone identity similarity export without private dialogue."""
import json
import math
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class IdentityEchoesTests(unittest.TestCase):
    def test_profile_and_pair_contract(self):
        data = json.loads((ROOT / "data/public/identity_echoes.json").read_text())
        hall = json.loads((ROOT / "frontend/src/characters/hall.json").read_text())
        ids = {p["id"] for p in hall["people"]}
        profiles = data["profiles"]
        keys = {(p["character"], p["scope"]) for p in profiles}
        scopes = {"ATLA", "LOK"} | {f"{s}-B{i:02}" for s, count in (("ATLA", 3), ("LOK", 4))
                              for i in range(1, count + 1)}
        self.assertEqual(len(keys), len(profiles))
        self.assertEqual({p["scope"] for p in profiles}, scopes)
        for profile in profiles:
            self.assertEqual(set(profile), {"character", "scope", "words", "episodes", "language", "mentions"})
            self.assertIn(profile["character"], ids)
            words, episodes = (600, 4) if "-B" in profile["scope"] else (1200, 6)
            self.assertGreaterEqual(profile["words"], words)
            self.assertGreaterEqual(profile["episodes"], episodes)
            for key in ("language", "mentions"):
                self.assertTrue(all(isinstance(x, (int, float)) and math.isfinite(x) and 0 <= x <= 1000
                                    for x in profile[key].values()))
        seen = set()
        for first, second, full, strict, no_idf, low, high, forward, reverse in data["pairs"]:
            self.assertTrue(0 <= first < second < len(profiles))
            self.assertNotIn((first, second), seen)
            seen.add((first, second))
            self.assertTrue(all(0 <= x <= 1 for x in (full, strict, no_idf, low, high, forward, reverse)))
            self.assertLessEqual(low, high)
        self.assertEqual(len(seen), math.comb(len(profiles), 2))
