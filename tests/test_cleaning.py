import unittest
from dialogue import classify, WORD
from identity import index_names, resolve


class Cleaning(unittest.TestCase):
    def setUp(self):
        self.names = index_names([dict(name='X',qid='1'),dict(name='Y',qid='2'),
                                  dict(name='Y',qid='3')])

    def test_alias(self):
        self.assertEqual(resolve(' x: ',self.names),('1','candidate'))
        self.assertEqual(resolve('Y',self.names),('','ambiguous'))
        self.assertEqual(resolve('Z',self.names),('','unmatched'))

    def test_structure(self):
        for text,speaker,status in [('[...]','','stage'),('','X','empty'),('abc','','missing_speaker'),
                                    ('[abc','X','review_format'),('abc','X & Y','group')]:
            self.assertEqual(classify(text,speaker,self.names)[0],status)
        self.assertEqual(classify('[abc] def','X',self.names),('candidate','def','1'))
        self.assertEqual(len(WORD.findall("abc-def ghi’s 123")),2)

    def test_offline_import(self):
        from pathlib import Path
        from tempfile import TemporaryDirectory
        from unittest.mock import patch
        import dialogue
        with TemporaryDirectory() as tmp:
            folder = Path(tmp)
            mapping = folder/'mapping.csv'
            mapping.write_text('book,chapter,episode_id\n1,1,TEST1\n1,2,TEST2\n')
            (folder/'episodes.csv').write_text('episode_id,series\nTEST1,S\nTEST2,S\n')
            (folder/'names.csv').write_text('name,qid\nX,1\n')
            (folder/'series_links.csv').write_text('series,qid\nS,1\n')
            with patch.object(dialogue,'PRIVATE',folder),patch.object(dialogue,'METADATA',folder):
                for header in ['Book,ep_number,Character,script','book_num,chapter_num,character,character_words']:
                    src = folder/'input.csv'
                    src.write_text(header+'\n1,1,X,abc\n1,1,X,abc\n1,1,,[xyz]\n')
                    dialogue.run(src,mapping,'unit test')
                self.assertEqual(len(list(folder.glob('*/metrics.csv'))),2)
                for f in folder.glob('*/metrics.csv'):
                    a,b = dialogue.read(f)
                    self.assertEqual((a['repeat_flags'],a['candidate_words'],a['stage']),('1','2','1'))
                    self.assertEqual((b['coverage'],b['candidate_words']),('missing',''))

    def test_title_collision(self):
        names = index_names([dict(qid='Q6107348',name='Earth Queen')])
        self.assertEqual(resolve('Earth Queen',names),('','unmatched'))
