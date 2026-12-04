import unittest
from assist.danger import is_danger
from assist.schema import validate


class GuardTests(unittest.TestCase):
    def test_danger(self):
        self.assertTrue(is_danger("SYNTHETIC: he has a KNIFE"))
        self.assertFalse(is_danger("SYNTHETIC: where is legal aid"))

    def test_valid(self):
        out = validate({"needs": ["legal"], "forms": [], "urgency": "low"})
        self.assertFalse(out["fallback"])

    def test_invalid_falls_back(self):
        for bad in [None, 5, "hi", {}, {"needs": ["x"], "forms": [], "urgency": "low"},
                    {"needs": [{}], "forms": [], "urgency": "low"},
                    {"needs": ["legal"], "forms": [], "urgency": "low", "phone": "1"}]:
            self.assertTrue(validate(bad)["fallback"], bad)


if __name__ == "__main__":
    unittest.main()
