"""Run with python scripts/test_verify_forecasts.py."""
import unittest
import verify_forecasts as v

class Verification(unittest.TestCase):
    def setUp(self):
        self.t=v.D(2025,12,30,0,tzinfo=v.utc)
        self.data=dict(at=self.t.isoformat(),times=[(self.t+v.timedelta(hours=i)).isoformat() for i in range(0,169,3)],
                       points=[[0,35,-20,[123]*57,[2800]*57]])
    def pairs(self,h,x=35,k="Hs"):
        return list(v.match(self.data,[(k,"source",self.t+v.timedelta(hours=h),x,-20,1,None)]))
    def test_limits(self):
        for h in (-1,0,1,170):self.assertFalse(self.pairs(h))
        self.assertEqual(self.pairs(24)[0][4],1)
        self.assertEqual(self.pairs(27)[0][4],2)
        self.assertEqual(self.pairs(168)[0][4],7)
        self.assertFalse(self.pairs(3,36))
    def test_values(self):
        self.assertEqual(self.pairs(3)[0][7],1.23)
        self.assertEqual(self.pairs(3,k='T')[0][7],28)
        self.data['points'][0][3][1]=None
        self.assertFalse(self.pairs(3))
    def test_errors(self):
        self.assertEqual(v.scores([]),'0 | — | — | — | — | —')
        self.assertEqual(v.scores([(1,2),(3,2)]),'2 | 0,000 | 1,000 | 1,000 | 0,500 | —')

if __name__=='__main__':unittest.main()

