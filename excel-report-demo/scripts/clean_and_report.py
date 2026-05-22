from pathlib import Path
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data" / "sample_orders.csv"
OUT = ROOT / "outputs"
OUT.mkdir(parents=True, exist_ok=True)

df = pd.read_csv(DATA)
df.columns = [c.strip().lower() for c in df.columns]
df["customer"] = df["customer"].astype(str).str.strip()
df["category"] = df["category"].astype(str).str.strip().str.lower()
df["status"] = df["status"].astype(str).str.strip().str.lower()
df["order_date"] = pd.to_datetime(df["order_date"], errors="coerce")
df["quantity"] = pd.to_numeric(df["quantity"], errors="coerce").fillna(0).astype(int)
df["unit_price"] = pd.to_numeric(df["unit_price"], errors="coerce").fillna(0)
df["amount"] = df["quantity"] * df["unit_price"]
df["month"] = df["order_date"].dt.to_period("M").astype(str)
df["needs_check"] = (df["quantity"] <= 0) | (df["amount"] <= 0) | (df["status"] != "paid") | df["order_date"].isna()

paid = df[df["status"] == "paid"].copy()
monthly = paid.groupby("month", as_index=False).agg(order_count=("order_id", "count"), total_quantity=("quantity", "sum"), total_amount=("amount", "sum"))
category = paid.groupby("category", as_index=False).agg(order_count=("order_id", "count"), total_amount=("amount", "sum"))
customer = paid.groupby("customer", as_index=False).agg(order_count=("order_id", "count"), total_amount=("amount", "sum"))

outputs = [
    ("clean_orders.csv", df),
    ("monthly_summary.csv", monthly),
    ("category_summary.csv", category),
    ("customer_summary.csv", customer),
]

print(f"input rows: {len(df)}")
print(f"exception rows needing check: {int(df['needs_check'].sum())}")
for name, table in outputs:
    table.to_csv(OUT / name, index=False, encoding="utf-8-sig")
    print(f"created outputs/{name}")
