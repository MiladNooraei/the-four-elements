import json
from pathlib import Path
import unittest


class ElementalSanctuary(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        src = Path("frontend/src")
        cls.trees = json.loads((src / "elements/arts.json").read_text())
        cls.people = {p["id"]: p for p in json.loads((src / "characters/hall.json").read_text())["people"]}
        cls.episodes = {e["id"] for e in json.loads((src / "books/chapters.json").read_text())}
        cls.arts = {art["name"]: art for t in cls.trees.values() for art in t["arts"]}

    def test_catalog(self):
        self.assertEqual(set(self.trees), {"Water", "Earth", "Fire", "Air", "Energy"})
        self.assertEqual(len(self.arts), sum(len(t["arts"]) for t in self.trees.values()))
        self.assertEqual(len(self.episodes), 113)
        for key, tree in self.trees.items():
            self.assertEqual(key, tree["name"])
            self.assertTrue(tree["story"] and tree["history"])
            self.assertTrue(set(tree["episodes"]) <= self.episodes)
            self.assertTrue(set(tree["roster"]) <= self.people.keys())
            self.assertEqual(len(set(tree["roster"])), len(tree["roster"]))
            for p in self.people.values():
                if key in p["bending"]:
                    self.assertIn(p["id"], tree["roster"])

    def test_scenes(self):
        for tree in self.trees.values():
            for art in tree["arts"]:
                self.assertTrue(all(art[k] for k in ("symbol", "kind", "story", "history", "scenes")))
                self.assertEqual(len(art["scenes"]), len({s["episode"] for s in art["scenes"]}))
                for scene in art["scenes"]:
                    self.assertIn(scene["episode"], self.episodes)
                    self.assertTrue(scene["moment"] and scene["people"])
                    self.assertEqual(len(scene["people"]), len(set(scene["people"])))
                    for key in scene["people"]:
                        self.assertIn(key, self.people)
                        if tree["name"] != "Energy" or art["kind"] == "Energybending":
                            self.assertIn(key, tree["roster"])

    def test_classification(self):
        self.assertEqual(self.arts["Bending suppression"]["kind"], "Bloodbending")
        self.assertEqual(self.arts["Bending removal"]["kind"], "Energybending")
        self.assertEqual(self.arts["Spiritual projection"]["kind"], "Spiritual ability")
        self.assertEqual(self.arts["Chi blocking"]["kind"], "Non-bending skill")
        self.assertEqual({self.people[k]["name"] for k in self.trees["Energy"]["roster"]}, {"Aang", "Korra"})

    def test_era_examples(self):
        for name, expected in [("Metalbending", (1, 8)), ("Bloodbending", (2, 3))]:
            counts = tuple(len({k for scene in self.arts[name]["scenes"]
                                if scene["episode"].startswith(prefix) for k in scene["people"]})
                           for prefix in ("ATLA", "LOK"))
            self.assertEqual(counts, expected)

class AvatarState(unittest.TestCase):
    def test_avatar_circle(self):
        src = Path('frontend/src')
        entries = json.loads((src/'elements/avatars.json').read_text())
        people = json.loads((src/'characters/hall.json').read_text())['people']
        avatars = {p['id']: p for p in people if p['kind'] == 'Avatar'}
        chapters = {e['id'] for e in json.loads((src/'books/chapters.json').read_text())}
        self.assertEqual({r['id'] for r in entries}, set(avatars))
        self.assertEqual([(avatars[r['id']]['name'], r['element']) for r in entries], [
            ('Wan','Fire'), ('Yangchen','Air'), ('Kuruk','Water'), ('Kyoshi','Earth'),
            ('Roku','Fire'), ('Aang','Air'), ('Korra','Water')])
        for r in entries:
            self.assertTrue(r['story'] and r['moment'] and r['era'])
            self.assertTrue(r['episodes'] and set(r['episodes']) <= chapters)
            self.assertEqual(len(r['eyes']), 4)
            self.assertTrue(all(0 < coordinate < 100 for coordinate in r['eyes']))
