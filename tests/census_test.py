import sys
import unittest
from tempfile import TemporaryDirectory
from pathlib import Path

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
import census
import census_fetch
import census_repos

class Census(unittest.TestCase):
    def test_author_is_not_identity(self):
        with TemporaryDirectory() as tmp:
            p=Path(tmp)
            def status(n,ref):
                u='https://gtaviki.com/mods/5/title'
                (p/census.key(u)).write_text('<title>Mod</title>'+ref)
                return census.inspect_rows([dict(Pagina=u,Titulo=n,Autor='Ana')],p,
                    [dict(id='example',url='https://github.com/ana/example',name='Example',authors=[dict(name='Ana')])])[0][6]
            self.assertEqual(status('Example','https://github.com/ANA/Example/releases'),'likely_existing')
            self.assertEqual(status('Unrelated','https://github.com/ana/practice'),'external_lead')
            self.assertEqual(status('Unrelated','https://github.com/letilav0/VISE'),'no_repo_link')
            self.assertEqual(status('Example v1.0',''),'possible_overlap')

    def test_scope(self):
        self.assertTrue(census_fetch.allowed('https://gtaviki.com/mods/1216/Driftify'))
        for u in ['https://gtaviki.com.evil.test/mods/abc','http://gtaviki.com/mods/abc','https://vicemods.net/mods/download','https://github.com/other/file.zip']:
            self.assertFalse(census_fetch.allowed(u))
        self.assertFalse(census_repos.allowed('https://github.com/a/b/releases/download/b/c.zip'))
        self.assertEqual(census.safe('=1+1'),"'=1+1")

    def test_identity(self):
        s='repository_id" content="123" repository_nwo" content="new/name" repository_is_fork" content="true"'
        self.assertEqual(census_repos.identity(s),('123','https://github.com/new/name','fork'))
        self.assertEqual(census_repos.identity('Page not found')[2],'inconclusive')

if __name__=='__main__':
    unittest.main()
