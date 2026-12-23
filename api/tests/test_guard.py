"""Tests for the SELECT-only SQL guard."""
from __future__ import annotations

import unittest

from app.guard import check_sql


class TestSqlGuard(unittest.TestCase):
    def test_allows_simple_select(self) -> None:
        q = "SELECT region, SUM(revenue) AS revenue FROM sales GROUP BY region;"
        self.assertEqual(
            check_sql(q),
            "SELECT region, SUM(revenue) AS revenue FROM sales GROUP BY region",
        )

    def test_allows_cte_with(self) -> None:
        q = "WITH monthly AS (SELECT region, revenue FROM sales) SELECT * FROM monthly"
        self.assertTrue(check_sql(q).lower().startswith("with"))

    def test_blocks_multi_statement(self) -> None:
        with self.assertRaises(ValueError):
            check_sql("SELECT * FROM sales; DROP TABLE sales")

    def test_blocks_drop_delete_insert_update(self) -> None:
        for bad in [
            "DROP TABLE sales",
            "DELETE FROM sales WHERE region = 'North'",
            "INSERT INTO sales VALUES (1)",
            "UPDATE sales SET revenue = 0",
            "ALTER TABLE sales ADD COLUMN x INT",
        ]:
            with self.assertRaises(ValueError, msg=f"Should block: {bad}"):
                check_sql(bad)

    def test_blocks_duckdb_file_readers(self) -> None:
        for bad in [
            "SELECT * FROM read_csv('/etc/passwd')",
            "SELECT * FROM read_parquet('secret.parquet')",
            "SELECT * FROM read_json('config.json')",
            "SELECT * FROM glob('/tmp/*')",
            "ATTACH 'foo.db' AS foo",
            "COPY sales TO '/tmp/out.csv'",
        ]:
            with self.assertRaises(ValueError, msg=f"Should block: {bad}"):
                check_sql(bad)

    def test_blocks_comment_obfuscation(self) -> None:
        with self.assertRaises(ValueError):
            check_sql("/* harmless */ DELETE FROM sales")


if __name__ == "__main__":
    unittest.main()
