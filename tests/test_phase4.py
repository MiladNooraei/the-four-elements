import json
import unittest
from pathlib import Path


class Phase4(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data=json.loads(Path('data/public/analysis.json').read_text())

    def test_coverage(self):
        episodes=self.data['episodes']
        self.assertEqual(len(set(x['episode'] for x in episodes)),113)
        self.assertEqual(len(episodes),113)
        recovered={x['episode'] for x in episodes if x['recovered']}
        source=json.loads(Path('data/phase4_sources.json').read_text())['recovered']
        self.assertEqual(len(recovered),5)
        self.assertEqual(recovered,{x['episode'] for x in source if x['recap_match']})
        for b in self.data['books']:
            sub=[x for x in episodes if x['episode'].startswith(b['scope'])]
            self.assertEqual(len(sub),b['episodes'])
            for k in ('words','rows'):
                self.assertEqual(sum(x[k] for x in sub),b[k])
            self.assertLessEqual(b['mapped'],b['rows'])

    def test_links_and_aggregates(self):
        eps={x['episode'] for x in self.data['episodes']}
        self.assertEqual(len(self.data['neighbors']),226)
        for e in eps:
            self.assertEqual({r['cross'] for r in self.data['neighbors'] if r['source']==e},{True,False})
        for edge in self.data['neighbors']:
            self.assertIn(edge['target'],eps)
            self.assertNotEqual(edge['source'],edge['target'])
            self.assertEqual(edge['cross'],edge['source'].split('-')[0]!=edge['target'].split('-')[0])
            self.assertTrue(0<=edge['cosine']<=1)
        for k,rows in self.data.items():
            for row in rows:
                self.assertFalse(set(row)&{'script','text','record','speaker','full_text','utterance','sequence'})
                self.assertTrue(all(t.isalpha() for t in row.get('terms',[])))
                self.assertLessEqual(len(row.get('terms',[])),5)
                if k=='characters':
                    self.assertGreaterEqual(row['words'],200)
                    self.assertGreaterEqual(row['rows'],30)
