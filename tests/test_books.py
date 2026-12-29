import csv
import json
import unittest
from pathlib import Path


class Books(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        base = Path('frontend/src/books')
        cls.chapters = json.loads((base/'chapters.json').read_text())
        cls.counts = json.loads((base/'counts.json').read_text())
        cls.data = json.loads(Path('data/public/analysis.json').read_text())
        cls.episodes = {e['episode']: e for e in cls.data['episodes']}

    def test_chapters(self):
        with open('data/processed/episodes.csv') as f:
            source = {e['episode_id']: e for e in csv.DictReader(f)}
        self.assertEqual(len(self.chapters), 113)
        self.assertEqual({c['id'] for c in self.chapters}, set(self.episodes))
        self.assertEqual(len({c['summary'] for c in self.chapters}), 113)
        for chapter in self.chapters:
            row = source[chapter['id']]
            self.assertEqual(set(chapter), {'id','book','title','airdate','summary','source'})
            for key, field in [('title','title'),('airdate','airdate'),('book','book_name'),('source','url')]:
                self.assertEqual(chapter[key],row[field])
            self.assertTrue(20 < len(chapter['summary']) <= 180)

    def test_distributions(self):
        self.assertEqual(set(self.counts), {b['scope'] for b in self.data['books'] if '-B' in b['scope']})
        for scope, book in self.counts.items():
            self.assertEqual(set(book), {'ids','terms','speakers'})
            ids = book['ids']
            self.assertEqual(ids, sorted(k for k in self.episodes if k.startswith(scope+'-')))
            cast = {c['id']:c for c in self.data['characters'] if c['scope']==scope}
            self.assertEqual(set(cast), set(book['speakers']))
            for key, values in book['speakers'].items():
                self.assertEqual(len(values),len(ids))
                self.assertTrue(all(type(v) is int and v>=0 for v in values))
                self.assertEqual(sum(values),cast[key]['words'])
            lead = 'Q1640011' if scope.startswith('ATLA') else 'Q2536755'
            for i, key in enumerate(ids):
                ep = self.episodes[key]
                self.assertLessEqual(sum(a[i] for a in book['speakers'].values()),ep['words'])
                self.assertAlmostEqual(100*book['speakers'][lead][i]/ep['words'],ep['lead_pct'],delta=.00501)

    def test_vocabulary(self):
        for book in self.counts.values():
            self.assertEqual(len(book['terms']),6)
            for entry in book['terms']:
                self.assertEqual(set(entry),{'word','hits','elsewhere'})
                self.assertRegex(entry['word'],r'^[a-z]+$')
                self.assertGreaterEqual(entry['hits'],10)
                self.assertGreaterEqual(entry['elsewhere'],5)
        for cluster in self.data['topics']:
            self.assertTrue(set(cluster['examples']) <= set(self.episodes))
