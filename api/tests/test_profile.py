"""Tests for data cleaning, schema profiling, and link suggestions."""
from __future__ import annotations

import unittest

import pandas as pd

from app.profile import clean, profile_frame, suggest_links


class TestProfile(unittest.TestCase):
    def test_clean_normalizes_columns_and_dates(self) -> None:
        raw = pd.DataFrame(
            {
                " Order Date ": ["2025-01-01", "2025-02-01", None],
                "Total Revenue": [100.5, 200.0, None],
                "Empty Col": [None, None, None],
            }
        )
        cleaned = clean(raw)
        self.assertEqual(list(cleaned.columns), ["order_date", "total_revenue"])
        self.assertEqual(len(cleaned), 2)
        self.assertTrue(pd.api.types.is_datetime64_any_dtype(cleaned["order_date"]))

    def test_profile_frame_structure(self) -> None:
        df = pd.DataFrame({"region": ["North", "South", None], "revenue": [10, 20, 30]})
        prof = profile_frame("sales", df)
        self.assertEqual(prof["table"], "sales")
        self.assertEqual(prof["rows"], 3)
        self.assertEqual(len(prof["columns"]), 2)
        self.assertAlmostEqual(prof["columns"][0]["null_pct"], 33.3, places=1)
        self.assertEqual(len(prof["sample_rows"]), 3)

    def test_suggest_links_finds_shared_keys(self) -> None:
        sales = pd.DataFrame({"product_id": ["P001", "P002"], "revenue": [100, 200]})
        products = pd.DataFrame({"product_id": ["P001", "P003"], "category": ["A", "B"]})
        links = suggest_links({"sales": sales, "products": products})
        self.assertEqual(len(links), 1)
        self.assertEqual(links[0]["column"], "product_id")
        self.assertEqual(links[0]["overlap"], 1)


if __name__ == "__main__":
    unittest.main()
