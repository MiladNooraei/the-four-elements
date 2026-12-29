import csv
import json
from pathlib import Path
import unittest


class Atlas(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        records = json.loads(Path('frontend/src/world/places.json').read_text())
        cls.sites = {row['id']: row for row in records}
        assert len(cls.sites) == len(records)
        data = json.loads(Path('data/public/analysis.json').read_text())
        cls.people = {p['id'] for p in data['characters']}
        cls.episodes = {e['episode'] for e in data['episodes']}
        with Path('data/processed/episodes.csv').open() as f:
            cls.index = {e['episode_id']: e for e in csv.DictReader(f)}

    def test_connections(self):
        for site in self.sites.values():
            self.assertIn(site['scene'], ('world', 'spirit', 'city'))
            self.assertTrue(all(0 < site[k] < 100 for k in ('x','y')))
            self.assertTrue(site['stories'] and site['region'] and site['description'])
            for era, story in site['stories'].items():
                self.assertTrue(story['event'] and story['episodes'] and story['characters'])
                self.assertTrue(set(story['characters']) <= self.people)
                for ep in story['episodes']:
                    key = ep['id']
                    self.assertIn(key, self.episodes)
                    self.assertEqual(self.index[key]['series'], era)
                    self.assertEqual(self.index[key]['title'], ep['title'])
                    self.assertEqual(self.index[key]['url'], ep['source'])
                    self.assertTrue(ep['reference'].endswith('_season_'+self.index[key]['book']))

    def test_era_boundaries(self):
        for site in self.sites.values():
            if site['scene'] == 'city' or site['id'] in ('metal', 'republic'):
                self.assertEqual(set(site['stories']), {'LOK'})
        self.assertIn('Q125506116', self.sites['king']['stories']['ATLA']['characters'])
        self.assertNotIn('Q105027826', self.sites['king']['stories']['ATLA']['characters'])
