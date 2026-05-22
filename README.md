# Chris 数据处理 / IT助理 / 办公自动化作品集

这是一个面向 **数据处理专员、IT助理、办公自动化助理、电商数据助理、Python自动化助理** 岗位的个人作品集。

作品集重点展示：用 Python 和办公自动化思维，把重复性的表格整理、数据清洗、简单报表、商品信息整理等工作做成可重复运行的脚本和清晰交付物。

## 求职方向

- 数据处理专员 / 数据录入与整理
- 办公自动化助理 / Python 自动化助理
- IT助理 / 信息化助理 / 系统维护助理
- 电商数据助理 / 商品资料维护 / 运营数据助理

## 核心能力

- 使用 Python 读取、清洗、汇总 CSV/Excel 类数据
- 处理常见脏数据：空格、大小写不一致、缺失值、异常状态、日期格式不统一
- 自动生成按月份、品类、客户等维度的汇总报表
- 从安全的公开/模拟页面提取商品信息并整理成 CSV
- 能把办公需求拆成：输入数据 -> 自动处理 -> 输出文件 -> 检查结果
- 理解基础命令行、文件路径、运行脚本、检查输出文件等 IT 支持常见操作

## 推荐查看顺序

1. [`excel-report-demo/`](excel-report-demo/)：订单数据自动清洗与报表生成，最适合数据处理 / 办公自动化岗位。
2. [`public-data-demo/`](public-data-demo/)：商品信息提取与清洗，适合电商数据助理 / 信息整理岗位。
3. [`hermes-workflow-demo/`](hermes-workflow-demo/)：办公自动化任务拆解与交付流程说明，适合 IT助理 / 自动化助理岗位。
4. [`resume/chris_resume_cn.md`](resume/chris_resume_cn.md)：中文简历版本，可复制到招聘平台。

## 项目总览

### 1. 订单数据自动清洗与报表生成

位置：`excel-report-demo/`

模拟办公室常见的订单表整理工作。脚本会读取原始订单 CSV，统一字段格式，计算订单金额，标记异常记录，并生成按月份、品类、客户维度的汇总报表。

输出文件：

- `outputs/clean_orders.csv`：清洗后的订单明细
- `outputs/monthly_summary.csv`：按月份汇总
- `outputs/category_summary.csv`：按品类汇总
- `outputs/customer_summary.csv`：按客户汇总

体现能力：Excel/CSV 数据处理、pandas、报表自动化、异常数据检查。

### 2. 商品信息提取与清洗

位置：`public-data-demo/`

使用本地静态 HTML 模拟公开商品列表，避免真实网站抓取的合规风险。脚本提取商品名称、类别、价格、销量、评分等字段，并生成明细和类别汇总。

输出文件：

- `outputs/products.csv`：商品明细
- `outputs/category_summary.csv`：按类别汇总

体现能力：HTML 解析、字段清洗、商品资料整理、CSV 输出。

### 3. 办公自动化工作流说明

位置：`hermes-workflow-demo/`

说明如何把一个办公自动化需求拆成计划、执行、检查、交付几个步骤。适合展示任务拆解、验收标准、文档交付和基础 IT 支持意识。

## 运行方式

```bash
pip install -r requirements.txt

cd excel-report-demo
python scripts/generate_sample_data.py
python scripts/clean_and_report.py

cd ../public-data-demo
python scripts/scrape_demo_products.py
```

## 适合投递的平台和岗位

- BOSS直聘：数据处理、文员/数据整理、办公自动化助理、IT助理、电商数据助理
- 智联招聘：数据处理专员、信息化助理、报表助理、系统录入/维护助理
- 拉勾：初级数据处理、运营数据助理、Python 自动化助理
- Upwork / Fiverr：CSV 数据清洗、Excel 数据整理、网页信息整理、简单 Python 自动化脚本

## 对外展示说明

本作品集不包含真实公司数据、账号、token、内部日志或私人路径。所有数据均为模拟样例，仅用于展示数据处理和办公自动化能力。
