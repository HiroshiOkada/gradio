# Supabaseデータからダッシュボードを作成

Tags: TABULAR, DASHBOARD, PLOTS

[Supabase](https://supabase.com/)は、ウェブおよびモバイルアプリケーションの構築に役立つPostgreSQLデータベース、認証、その他の機能を提供するクラウドベースのオープンソースバックエンドです。このチュートリアルでは、Supabaseからデータを読み取り、**リアルタイム**でGradioダッシュボードにプロットする方法を学びます。

**前提条件:** 始めるには、無料のSupabaseアカウントが必要です。ここでサインアップできます：[https://app.supabase.com/](https://app.supabase.com/)

このエンドツーエンドのガイドでは、以下のことを学びます：

- Supabaseでテーブルを作成
- Supabase Pythonクライアントを使用してSupabaseにデータを書き込む
- Gradioでリアルタイムダッシュボードを作成してデータを可視化

Supabaseに既にデータを保有している場合は、最初の2つのセクションをスキップして、[データの可視化](#supabaseのデータをリアルタイムのgradioダッシュボードで可視化)に直接進むことができます！

## Supabaseでテーブルを作成

まず、可視化するデータが必要です。この[優れたガイド](https://supabase.com/blog/loading-data-supabase-python)に従って、偽の商取引データを作成し、Supabaseに配置します。

1\. Supabaseで新しいプロジェクトを作成します。ログインしたら、「New Project」ボタンをクリックします。

2\. プロジェクトに名前とデータベースパスワードを与えます。プランも選択できます（私たちの目的には、Free Tierで十分です！）

3\. データベースが起動している間（最大2分かかる場合があります）、APIキーが表示されます。

4\. 左ペインで「Table Editor」（テーブルアイコン）をクリックして新しいテーブルを作成します。次のスキーマを持つ単一の`Product`テーブルを作成します：

<center>
<table>
<tr><td>product_id</td><td>int8</td></tr>
<tr><td>inventory_count</td><td>int8</td></tr>
<tr><td>price</td><td>float8</td></tr>
<tr><td>product_name</td><td>varchar</td></tr>
</table>
</center>

5\. Saveをクリックしてテーブルスキーマを保存します。

テーブルの準備ができました！

## Supabaseにデータを書き込む

次のステップは、Supabaseデータセットにデータを書き込むことです。そのためにSupabase Pythonライブラリを使用します。

6\. ターミナルで次のコマンドを実行して`supabase`をインストールします：

```bash
pip install supabase
```

7\. プロジェクトURLとAPIキーを取得します。左ペインのSettings（ギアアイコン）をクリックし、「API」をクリックします。URLはProject URLボックスに記載されており、APIキーはProject API keys（`service_role`、`secret`タグ付き）に記載されています。

8\. 次に、以下のPythonスクリプトを実行してテーブルに偽のデータを書き込みます（ステップ7の`SUPABASE_URL`と`SUPABASE_SECRET_KEY`の値を入力する必要があります）：

```python
import supabase

# Supabaseクライアントを初期化
client = supabase.create_client('SUPABASE_URL', 'SUPABASE_SECRET_KEY')

# 書き込むデータを定義
import random

main_list = []
for i in range(10):
    value = {'product_id': i,
             'product_name': f"Item {i}",
             'inventory_count': random.randint(1, 100),
             'price': random.random()*100
            }
    main_list.append(value)

# データをテーブルに書き込む
data = client.table('Product').insert(main_list).execute()
```

Supabaseダッシュボードに戻り、ページを更新すると、`Product`テーブルに10行が充填されているのが見えるはずです！

## SupabaseのデータをリアルタイムのGradioダッシュボードで可視化

最後に、同じ`supabase` Pythonライブラリを使用してSupabaseデータセットからデータを読み取り、`gradio`を使用してリアルタイムダッシュボードを作成します。

注：このセクションでは、前のセクションを通らなかった場合のために、特定のステップ（Supabaseクライアントの作成など）を繰り返します。ステップ7で説明したように、データベースのプロジェクトURLとAPIキーが必要です。

9\. `Product`テーブルからデータを読み取り、pandas Dataframeとして返す関数を作成します：

```python
import supabase
import pandas as pd

client = supabase.create_client('SUPABASE_URL', 'SUPABASE_SECRET_KEY')

def read_data():
    response = client.table('Product').select("*").execute()
    df = pd.DataFrame(response.data)
    return df
```

10\. 1分ごとにすべてのアイテムの価格と在庫をプロットする2つのBarplotを持つ小さなGradioダッシュボードを作成し、リアルタイムで更新します：

```python
import gradio as gr

with gr.Blocks() as dashboard:
    with gr.Row():
        gr.BarPlot(read_data, x="product_id", y="price", title="価格", every=gr.Timer(60))
        gr.BarPlot(read_data, x="product_id", y="inventory_count", title="在庫", every=gr.Timer(60))

dashboard.queue().launch()
```

`gr.BarPlot()`に関数を渡すことで、BarPlotがウェブアプリが読み込まれたらすぐにデータベースをクエリし（`every`パラメータにより60秒ごとに再度クエリ）、以下のようになります：

<gradio-app space="gradio/supabase"></gradio-app>

## 結論

これで完了です！このチュートリアルでは、Supabaseデータセットにデータを書き込み、そのデータを読み取り、棒グラフとしてプロットする方法を学びました。Supabaseデータベースのデータを更新すると、Gradioダッシュボードが1分以内に更新されるのがわかります。

この例（または異なるデータセットで）にさらにプロットと可視化を追加して、より複雑なダッシュボードを構築してみてください！
