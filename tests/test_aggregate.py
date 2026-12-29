import csv
import unittest
from pathlib import Path


class Aggregates(unittest.TestCase):
    def test_aggregate_integrity(self):
        with Path('data/public/dialogue_aggregates.csv').open() as f:
            groups=list(csv.DictReader(f))
        with Path('data/processed/dialogue_coverage.csv').open() as f:
            episodes=list(csv.DictReader(f))
        self.assertEqual(len(groups),9)
        self.assertEqual(len({r['episode_id'] for r in episodes}),113)
        self.assertEqual(sum(r['status']=='one_row_excluded' for r in episodes),5)
        for r in groups:
            for k,v in r.items():
                if k not in ('series','book'):
                    self.assertGreaterEqual(float(v),0)
            self.assertEqual(round(100*int(r['lead_words'])/int(r['screened_words']),2),float(r['lead_word_pct']))
            if r['book']=='All':
                sub=[e for e in episodes if e['episode_id'].startswith(r['series']+'-')]
                for col in ('rows','words'):
                    self.assertEqual(sum(int(e[col]) for e in sub),int(r['observed_'+col]))
                    self.assertEqual(sum(int(e[col]) for e in sub if e['status']!='one_row_excluded'),int(r['screened_'+col]))
