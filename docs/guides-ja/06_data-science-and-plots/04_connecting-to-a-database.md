# データベースへの接続

ビジュアライゼーションしたいデータがデータベースに格納されている場合があります。SQLAlchemyを使用して、データベースの内容をすばやくpandas Dataframe形式に抽出し、gradioで使用できるようにしましょう。

まず`pip install sqlalchemy`をインストールしてから、いくつかの例を見てみましょう。

## SQLite

```python
from sqlalchemy import create_engine
import pandas as pd

engine = create_engine('sqlite:///your_database.db')

with gr.Blocks() as demo:
    gr.LinePlot(pd.read_sql_query("SELECT time, price from flight_info;", engine), x="time", y="price")
```

フィルタを含むよりインタラクティブなプロットを見てみましょう：

```python
from sqlalchemy import create_engine
import pandas as pd

engine = create_engine('sqlite:///your_database.db')

with gr.Blocks() as demo:
    origin = gr.Dropdown(["DFW", "DAL", "HOU"], value="DFW", label="Origin")

    gr.LinePlot(lambda origin: pd.read_sql_query(f"SELECT time, price from flight_info WHERE origin = {origin};", engine), inputs=origin, x="time", y="price")
```

## Postgres、mySQL、その他のデータベース

異なるデータベース形式を使用している場合、エンジンを交換するだけです。例えば：

```python
engine = create_engine('postgresql://username:password@host:port/database_name')
```

```python
engine = create_engine('mysql://username:password@host:port/database_name')
```

```python
engine = create_engine('oracle://username:password@host:port/database_name')
```
