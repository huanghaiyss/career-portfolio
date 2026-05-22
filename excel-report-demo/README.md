# 订单数据自动清洗与报表生成 Demo

## 项目定位

面向岗位：数据处理专员、办公自动化助理、Python自动化助理、电商数据助理。

这个项目模拟办公室常见的订单表整理工作：原始订单数据存在空格、大小写不统一、日期格式不一致、缺失数量、取消订单等问题。脚本自动完成清洗、计算、异常标记和汇总报表生成。

## 业务场景

日常工作中，订单数据可能来自 Excel、ERP 导出表、店铺后台或人工登记表。手工整理容易出现复制粘贴错误，也会浪费时间。本 Demo 展示如何用 Python 把重复操作变成可重复运行的脚本。

## 输入数据

- `data/sample_orders.csv`：模拟原始订单数据

样例问题：

- 客户名存在前后空格
- 订单状态有 `paid` / `PAID` / `cancelled`
- 日期格式包含 `2026-01-03` 和 `2026/01/08`
- 部分订单数量为空
- 取消订单需要识别

## 自动处理内容

脚本：`scripts/clean_and_report.py`

处理步骤：

1. 统一字段名称
2. 清理客户名、品类、订单状态中的空格和大小写
3. 转换日期、数量、单价字段
4. 自动计算订单金额 `amount`
5. 提取月份 `month`
6. 标记需要检查的异常记录 `needs_check`
7. 生成按月份、品类、客户维度的汇总报表

## 输出文件

运行后生成：

- `outputs/clean_orders.csv`：清洗后的订单明细，共 8 条
- `outputs/monthly_summary.csv`：按月份汇总，共 3 行
- `outputs/category_summary.csv`：按品类汇总，共 2 行
- `outputs/customer_summary.csv`：按客户汇总，共 4 行

主要输出字段：

```text
order_id, order_date, customer, category, product, quantity, unit_price, status, amount, month, needs_check
```

## 运行命令

```bash
cd excel-report-demo
python scripts/generate_sample_data.py
python scripts/clean_and_report.py
```

预期输出：

```text
created data/sample_orders.csv
input rows: 8
exception rows needing check: 3
created outputs/clean_orders.csv
created outputs/monthly_summary.csv
created outputs/category_summary.csv
created outputs/customer_summary.csv
```

## 展示的能力

- Python 读取和写入 CSV
- 使用 pandas 进行字段清洗、缺失值处理、日期处理和分组汇总
- 自动生成主管/同事可查看的报表文件
- 把每天手工筛选、复制、汇总的流程变成可重复运行脚本
- 能识别并标记需要人工复查的异常订单

## 面试讲解

这个项目模拟办公室里经常遇到的订单表整理工作。我用 Python 读取原始 CSV，统一字段格式，计算金额，标记异常订单，并自动生成按月、品类、客户的汇总表。如果公司每天都要做类似日报或周报，这类脚本可以减少重复复制粘贴和人工检查。
