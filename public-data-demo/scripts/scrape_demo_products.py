from pathlib import Path
import csv
import re
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
html = (ROOT / "data" / "demo_products.html").read_text(encoding="utf-8")
soup = BeautifulSoup(html, "html.parser")
OUT = ROOT / "outputs"
OUT.mkdir(parents=True, exist_ok=True)

def number(text, default=0.0):
    m = re.search(r"[0-9]+(?:\.[0-9]+)?", text or "")
    return float(m.group()) if m else default

def text_or_empty(card, selector):
    node = card.select_one(selector)
    return node.get_text(" ", strip=True) if node else ""

rows = []
for card in soup.select(".product"):
    price = number(text_or_empty(card, ".price"))
    sold = int(number(text_or_empty(card, ".sold")))
    rating = number(text_or_empty(card, ".rating"))
    stock = text_or_empty(card, ".stock")
    rows.append({
        "name": text_or_empty(card, "h2"),
        "category": card.get("data-category", "unknown"),
        "price": price,
        "sold": sold,
        "rating": rating,
        "attention": "yes" if stock == "低库存" or rating < 4.6 else "no",
    })

with (OUT / "products.csv").open("w", newline="", encoding="utf-8-sig") as f:
    writer = csv.DictWriter(f, fieldnames=["name", "category", "price", "sold", "rating", "attention"])
    writer.writeheader()
    writer.writerows(rows)

summary = {}
for r in rows:
    s = summary.setdefault(r["category"], {"category": r["category"], "product_count": 0, "total_sold": 0, "avg_price": 0.0})
    s["product_count"] += 1
    s["total_sold"] += r["sold"]
    s["avg_price"] += r["price"]
for s in summary.values():
    s["avg_price"] = round(s["avg_price"] / s["product_count"], 2)
with (OUT / "category_summary.csv").open("w", newline="", encoding="utf-8-sig") as f:
    writer = csv.DictWriter(f, fieldnames=["category", "product_count", "total_sold", "avg_price"])
    writer.writeheader()
    writer.writerows(summary.values())

print(f"parsed products: {len(rows)}")
print("created outputs/products.csv")
print("created outputs/category_summary.csv")
