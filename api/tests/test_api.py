"""API endpoint tests using FastAPI TestClient."""
from __future__ import annotations

import io
import unittest

from fastapi.testclient import TestClient

from app.main import app


class TestApiEndpoints(unittest.TestCase):
    def setUp(self) -> None:
        self.client = TestClient(app)

    def test_health(self) -> None:
        res = self.client.get("/health")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json(), {"status": "ok"})

    def test_sample_endpoint_profiles_three_tables_and_links(self) -> None:
        res = self.client.get("/sample")
        self.assertEqual(res.status_code, 200)
        body = res.json()
        self.assertIn("session_id", body)
        table_names = sorted(t["table"] for t in body["tables"])
        self.assertEqual(table_names, ["customers", "products", "sales"])
        link_cols = {l["column"] for l in body["links"]}
        self.assertIn("product_id", link_cols)
        self.assertIn("customer_id", link_cols)

    def test_upload_csv_and_reject_empty_file(self) -> None:
        csv_bytes = b"region,revenue\nNorth,500\nSouth,300\n"
        res = self.client.post(
            "/upload",
            files=[
                ("files", ("orders.csv", io.BytesIO(csv_bytes), "text/csv")),
                ("files", ("broken.csv", io.BytesIO(b""), "text/csv")),
            ],
        )
        self.assertEqual(res.status_code, 200)
        body = res.json()
        self.assertEqual(len(body["tables"]), 1)
        self.assertEqual(body["tables"][0]["table"], "orders")
        self.assertEqual(len(body["warnings"]), 1)


if __name__ == "__main__":
    unittest.main()
