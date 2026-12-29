import csv
import hashlib
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch
import phase3
import review_totals


class Phase3(unittest.TestCase):
    def test_public_projection(self):
        rows=phase3.build()
        self.assertEqual(len(rows),9)
        self.assertEqual(sum(x['episodes'] for x in rows if x['book']!='All'),113)
        for x in rows:
            self.assertTrue(all(k not in x for k in ('dialogue_rows','words','unique_speakers')))
            self.assertFalse(set(x)&{'speaker','script','full_text','character_words','text_without_brackets'})

    def test_review(self):
        with TemporaryDirectory() as tmp:
            d=Path(tmp)
            (d/'phase2b').mkdir()
            (d/'phase2b/characters.csv').write_text('id,series\nX,S\n')
            (d/'episodes.csv').write_text('episode_id,series\nS-B01-E01,S\nS-B01-E02,S\nS-B02-E01,S\n')
            r=d/'review.csv'
            r.write_text('record,episode_id,status,text_without_brackets\n1,S-B01-E01,candidate,abc\n2,S-B01-E02,candidate,def ghi\n3,S-B01-E02,candidate,def ghi\n')
            h=hashlib.sha256(r.read_bytes()).hexdigest()
            f=d/'decisions.csv'
            f.write_text(f'record,decision,speaker_id,review_sha256\n1,speech,X,{h}\n2,speech,X,{h}\n3,duplicate,,{h}\n')
            with patch.object(review_totals,'METADATA',d):
                a=review_totals.totals(d,f)
                self.assertEqual((a[0]['accepted_words'],a[0]['distinct_accepted_ids'],a[0]['source_present']),(3,1,2))
                self.assertIsNone(a[-1]['accepted_rows'])
                f.write_text(f.read_text().replace(h,'invalid'))
                with self.assertRaises(ValueError):
                    review_totals.totals(d,f)
