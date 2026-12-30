import json
import shutil
import tempfile
import unittest
from pathlib import Path

from avatar_legacy import EVIDENCE, EXPORT, THEMES, build, render


class AvatarLegacyTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = build()

    def test_export_is_current_and_deterministic(self):
        self.assertEqual(EXPORT.read_text(encoding="utf-8"), render())
        self.assertEqual(json.loads(render()), self.data)

    def test_named_avatars_and_unknowns(self):
        avatars = {avatar["id"]: avatar for avatar in self.data["avatars"]}
        self.assertEqual(len(avatars), 14)
        self.assertEqual(self.data["coverage"]["avatarTiers"], {"profile": 8, "attestation": 6})
        self.assertEqual(sum(bool(avatar["characterId"]) for avatar in avatars.values()), 7)
        self.assertIsNone(avatars["gun"]["characterId"])
        self.assertIsNone(avatars["salai"]["element"])
        self.assertEqual(avatars["zalir"]["element"], "Fire")
        self.assertEqual(avatars["xian"]["element"], "Earth")
        succession = [(edge["from"], edge["to"]) for edge in self.data["directSuccession"]]
        chain = ["szeto", "yangchen", "kuruk", "kyoshi", "roku", "aang", "korra"]
        self.assertEqual(succession, list(zip(chain, chain[1:])))

    def test_luyu_is_attested_by_the_film_production_designer(self):
        luyu = next(avatar for avatar in self.data["avatars"] if avatar["id"] == "luyu")
        self.assertEqual(luyu["coverage"], "attestation")
        self.assertIn("luyu_art", luyu["sourceRefs"])
        for key in ("element", "origin", "characterId", "decision", "editorialReading"):
            with self.subTest(key=key):
                self.assertIsNone(luyu[key])
        for key in ("temperament", "philosophy", "struggle"):
            self.assertIsNone(luyu["perspective"][key])
        self.assertFalse(any("luyu" in (edge["from"], edge["to"]) for edge in self.data["directSuccession"]))

    def test_expanded_profiles_keep_interpretations_sourced(self):
        sources = {source["id"] for source in self.data["sources"]}
        for avatar in self.data["avatars"]:
            with self.subTest(avatar=avatar["name"]):
                perspective = avatar["perspective"]
                self.assertTrue(set(perspective["sourceRefs"]) <= sources)
                if avatar["coverage"] == "profile":
                    self.assertTrue(all(perspective[key] for key in ("temperament", "philosophy", "struggle")))

    def test_chronology_uses_explicit_precedence(self):
        events = self.data["events"]
        self.assertEqual(len(events), 46)
        seen = {}
        for event in events:
            self.assertFalse(set(event["after"]) - seen.keys())
            self.assertNotIn("year", event)
            seen[event["id"]] = event
        self.assertEqual(seen["four-nations"]["precision"], "uncertain")
        self.assertNotIn("kyoshi-island", seen["dai-li"]["after"])
        self.assertIn("harmonic-convergence", seen["new-airbenders"]["after"])

    def test_wisdom_coverage_and_daily_order(self):
        entries = {entry["id"]: entry for entry in self.data["wisdom"]}
        order = self.data["dailyWisdomOrder"]
        self.assertCountEqual(order, entries.keys())
        self.assertEqual(len(entries), 32)
        self.assertEqual(len({entry["characterId"] for entry in entries.values()}), 19)
        self.assertEqual(len({entry["episodeId"].rsplit("-", 1)[0] for entry in entries.values()}), 7)
        self.assertEqual([entries[key]["theme"] for key in order], list(THEMES) * 4)
        self.assertEqual(self.data["coverage"]["wisdomSeries"], {"ATLA": 16, "LOK": 16})

    def test_wisdom_is_original_editorial_copy_and_bounded_provenance(self):
        sources = {source["id"]: source for source in self.data["sources"]}
        for entry in self.data["wisdom"]:
            with self.subTest(entry=entry["id"]):
                self.assertEqual(
                    entry.keys(),
                    {"id", "theme", "characterId", "episodeId", "title", "scene", "interpretation", "communityRefs"},
                )
                self.assertEqual(entry["scene"].keys(), {"description", "sourceRefs"})
                self.assertEqual(entry["interpretation"].keys(), {"meaning", "emotionalSignificance", "reflection"})
                self.assertEqual(sources[entry["episodeId"]]["kind"], "episode")
                self.assertIn(entry["episodeId"], entry["scene"]["sourceRefs"])
                for source_id in entry["communityRefs"]:
                    self.assertEqual(sources[source_id]["kind"], "community")
                    self.assertNotIn(source_id, entry["scene"]["sourceRefs"])

    def test_bad_source_dates_and_identity_links_fail(self):
        cases = [
            ("events.psv", "|relative|lion-turtle-cities|Wan", "|relative|city-portal|Wan", "Invalid reference"),
            ("events.psv", "|LOK-B02-E07,studio", "|fans_katara,studio", "Community source used as canon"),
            ("avatars.psv", "gun|Gun||||", "gun|Gun|Gun|||", "Wrong character identity"),
            ("succession.psv", "szeto|yangchen", "wan|yangchen", "Unknown link to first Avatar"),
            ("wisdom.psv", "|ATLA-B01-E04|", "|ATLA-B01-E99|", "Bad theme or episode"),
        ]
        for filename, old, new, message in cases:
            with self.subTest(filename=filename, old=old), tempfile.TemporaryDirectory() as temporary:
                evidence = Path(temporary)
                for path in EVIDENCE.glob("*.psv"):
                    shutil.copy(path, evidence)
                path = evidence / filename
                original = path.read_text(encoding="utf-8")
                self.assertIn(old, original)
                path.write_text(original.replace(old, new, 1), encoding="utf-8")
                with self.assertRaisesRegex(ValueError, message):
                    build(evidence)


if __name__ == "__main__":
    unittest.main()
