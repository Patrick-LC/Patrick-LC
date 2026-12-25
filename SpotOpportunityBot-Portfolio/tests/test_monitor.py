from dataclasses import replace
from datetime import timedelta
from unittest import TestCase

from monitor import compare, read_samples, replay


class MonitorTests(TestCase):
    def setUp(self):
        self.a, self.b, self.c, self.d = read_samples()

    def test_changes_and_gap_use_different_denominators(self):
        r = compare(self.a, self.b)
        self.assertAlmostEqual(r["cap_change_pct"], 5)
        self.assertAlmostEqual(r["oi_change_pct"], 20)
        self.assertAlmostEqual(r["reference_change_pct"], 100 * (10 / 9.5 - 1))
        self.assertAlmostEqual(r["price_gap_pct"], 5)
        self.assertTrue(r["watch"])

    def test_interleaved_symbols_have_independent_history(self):
        rows = list(replay([self.a, self.c, self.b, self.d]))
        self.assertEqual([r["symbol"] for r in rows], ["DEMO-A", "DEMO-B"])
        self.assertEqual([r["watch"] for r in rows], [True, False])

    def test_missing_reference_stays_missing(self):
        row = compare(self.c, self.d)
        self.assertIsNone(row["reference_change_pct"])
        self.assertIsNone(row["price_gap_pct"])

    def test_do_not_join_different_reference_series(self):
        r = compare(self.a, replace(self.b, series="changed"))
        self.assertIsNone(r["reference_change_pct"])
        self.assertAlmostEqual(r["price_gap_pct"], 5)

    def test_reject_invalid_inputs(self):
        for change in ({"cap": 0}, {"oi": -1}, {"price": float("inf")},
                       {"reference": float("nan")}, {"series": ""}):
            with self.assertRaises(ValueError):
                replace(self.b, **change)

    def test_reject_gaps_duplicates_reversals_and_mixed_symbols(self):
        for after in (self.a, self.d, replace(self.b, time=self.a.time - timedelta(hours=1)),
                      replace(self.b, time=self.a.time + timedelta(hours=2))):
            with self.assertRaises(ValueError):
                compare(self.a, after)

    def test_flat_oi_not_flagged(self):
        self.assertFalse(compare(self.a, replace(self.b, oi=self.a.oi))["watch"])
