import csv
import json
import unittest
from pathlib import Path


class CharacterChronicles(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        src = Path("frontend/src/characters")
        hall = json.loads((src / "hall.json").read_text())
        cls.people = {p["id"]: p for p in hall["people"]}
        cls.links = hall["links"]
        cls.counts = json.loads((src / "words.json").read_text())
        cls.data = json.loads(Path("data/public/analysis.json").read_text())
        cls.episodes = {row["episode"]: row for row in cls.data["episodes"]}
        cls.books = json.loads(Path("frontend/src/books/counts.json").read_text())
        with Path("data/processed/phase2b/characters.csv").open() as f:
            cls.identities = {row["id"]: row for row in csv.DictReader(f)}

    def test_profiles(self):
        self.assertTrue(self.identities.keys() <= self.people.keys())
        self.assertEqual(len({p["portrait"] for p in self.people.values()}), len(self.people))
        self.assertEqual(len({p["name"] for p in self.people.values()}), len(self.people))
        for key, p in self.people.items():
            if key in self.identities:
                self.assertTrue(set(self.identities[key]["series"].split('|')) <= set(p["series"]))
            self.assertTrue(p["moments"] and p["bio"] and p["bending"])
            for event in p["moments"]:
                self.assertIn(event["episode"], self.episodes)
                self.assertIn(event["episode"].split('-')[0], p["series"])

    def test_portraits(self):
        src = Path("frontend/src/assets")
        seen = set()
        for p in self.people.values():
            i = p["portrait"]
            if i < 32:
                self.assertTrue((src / f"portraits-{i // 8}.webp").exists())
                continue
            image = (src / f"faces/{i}.webp").read_bytes()
            self.assertEqual(image[8:12], b"WEBP")
            self.assertNotIn(image, seen)
            seen.add(image)

    def test_audit_coverage(self):
        with Path("docs/character_audit/resolutions.csv").open() as f:
            ledger = list(csv.DictReader(f))
        self.assertEqual(len(ledger), 245)
        self.assertEqual(len({r["id"] for r in ledger}), len(ledger) - 1)  # May and Jim share a body
        for r in ledger:
            self.assertEqual(self.people[r["id"]]["name"], r["display"])
            self.assertTrue(r["basis"])

    def test_connections(self):
        pairs = set()
        for link in self.links:
            a, b = link["a"], link["b"]
            self.assertNotEqual(a, b)
            self.assertIn(a, self.people)
            self.assertIn(b, self.people)
            self.assertTrue(link["left"] and link["right"] and link["kind"])
            self.assertIn(link["source"], set(self.episodes) | {"lineage"})
            self.assertNotIn(frozenset([a,b]), pairs)
            pairs.add(frozenset([a,b]))
        self.assertGreater(len(pairs), 167)
        families = {(x["a"], x["b"], x["right"]) for x in self.links if x["kind"] == "Family"}
        self.assertTrue({
            ("Q1640011", "Q2417573", "Son"), ("Q12879", "Q5976592", "Daughter"),
            ("Q12879", "Q104831881", "Daughter"), ("Q1997841", "Q125149528", "Daughter"),
            ("Q125149528", "Q125537676", "Son"),
        } <= families)

    def test_counts(self):
        qualified = [c for c in self.data["characters"] if c["scope"] in {"ATLA","LOK"}
                     and c["id"] in self.people]
        self.assertEqual({c["id"] for c in qualified}, set(self.counts))
        for key, values in self.counts.items():
            series = {c["scope"] for c in qualified if c["id"] == key}
            self.assertEqual(set(values), {e for e in self.episodes if e.split('-')[0] in series})
            for e, n in values.items():
                self.assertIs(type(n), int)
                self.assertTrue(0 <= n <= self.episodes[e]["words"])
            for c in self.data["characters"]:
                if c["id"] != key:
                    continue
                scope = c["scope"]
                total = sum(n for e,n in values.items() if e.startswith(scope+'-'))
                self.assertEqual(total, c["words"])
                if scope in self.books:
                    book = self.books[scope]
                    self.assertEqual([values[e] for e in book["ids"]],book["speakers"][key])
