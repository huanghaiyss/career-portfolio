from pathlib import Path
import csv

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
DATA.mkdir(parents=True, exist_ok=True)
rows = [
    ["order_id", "order_date", "customer", "category", "product", "quantity", "unit_price", "status"],
    ["A001", "2026-01-03", " 华东客户A ", "office", "Printer Paper", "10", "23.5", "paid"],
    ["A002", "2026/01/08", "华南客户B", "computer", "Keyboard", "2", "89", "PAID"],
    ["A003", "2026-01-12", "华东客户A", "office", "Notebook", "", "12", "paid"],
    ["A004", "2026-02-02", "华北客户C ", "computer", "Mouse", "5", "39.9", "cancelled"],
    ["A005", "2026-02-11", "华南客户B", "office", "Pen Set", "20", "6.5", "paid"],
    ["A006", "2026-02-15", "华东客户A", "computer", "USB Hub", "3", "59", "paid"],
    ["A007", "2026-03-04", "华西客户D", "office", "Folder", "30", "3.2", "paid"],
    ["A008", "2026-03-09", "华北客户C", "computer", "Monitor Stand", "1", "129", "paid"],
]
with (DATA / "sample_orders.csv").open("w", newline="", encoding="utf-8") as f:
    csv.writer(f).writerows(rows)
print("created data/sample_orders.csv")
