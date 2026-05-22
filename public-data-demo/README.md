# 商品信息提取与清洗 Demo

## 项目定位

面向岗位：电商数据助理、数据处理专员、办公自动化助理、Python自动化助理。

这个 Demo 使用本地静态 HTML 页面模拟公开商品列表，避免真实网站抓取带来的 robots、服务条款、反爬和数据授权风险。真实工作中，数据源可以替换为企业自有网页、授权接口、公开 API 或允许整理的资料页面。

## 业务场景

电商或运营岗位经常需要整理商品名称、类别、价格、销量、评分、库存状态等信息。本 Demo 展示如何从页面结构中提取字段，清洗成 CSV，并生成类别汇总，方便后续筛选、统计或导入系统。

## 输入数据

- `data/demo_products.html`：模拟商品列表页面

提取字段：

- `name`：商品名
- `category`：类别
- `price`：价格
- `sold`：销量
- `rating`：评分
- `attention`：是否需要关注

## 自动处理内容

脚本：`scripts/scrape_demo_products.py`

处理步骤：

1. 读取本地 HTML 商品列表
2. 使用 BeautifulSoup 解析商品卡片
3. 提取商品名、类别、价格、销量、评分和库存状态
4. 将价格、销量、评分转换为可统计数字
5. 根据低库存或低评分生成关注标记 `attention`
6. 输出商品明细和类别汇总 CSV

## 输出文件

运行后生成：

- `outputs/products.csv`：商品明细，共 4 条
- `outputs/category_summary.csv`：按类别汇总，共 2 行

主要输出字段：

```text
name, category, price, sold, rating, attention
```

## 运行命令

```bash
cd public-data-demo
python scripts/scrape_demo_products.py
```

预期输出：

```text
parsed products: 4
created outputs/products.csv
created outputs/category_summary.csv
```

## 展示的能力

- 合规、安全的数据采集设计
- HTML 解析和字段提取
- 数字字段清洗：价格、销量、评分
- CSV 输出和类别汇总统计
- 将非结构化页面信息整理成可筛选表格

## 面试讲解

这个项目模拟电商商品资料整理工作。我没有直接抓取真实网站，而是用本地静态页面模拟公开商品列表，重点展示字段提取和清洗能力。真实工作中，如果公司提供授权页面、API 或导出文件，可以用同样的方法整理商品名、价格、销量、库存等信息。
