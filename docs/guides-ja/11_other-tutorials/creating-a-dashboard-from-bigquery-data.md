# BigQueryデータからリアルタイムダッシュボードを作成

Tags: TABULAR, DASHBOARD, PLOTS

[Google BigQuery](https://cloud.google.com/bigquery)は、非常に大規模なデータセットの処理のためのクラウドベースサービスです。サーバーレスでスケーラブルなデータウェアハウスソリューションで、ユーザーが[SQLライクなクエリを使用して](https://www.oreilly.com/library/view/google-bigquery-the/9781492044451/ch01.html)データを分析できます。

このチュートリアルでは、PythonでBigQueryデータをクエリし、`gradio`を使用してリアルタイムで更新されるダッシュボードに表示する方法を示します。ダッシュボードは以下のようになります：

<img src="https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/gradio-guides/bigquery-dashboard.gif">

このガイドでは以下のステップをカバーします：

1. BigQuery資格情報のセットアップ
2. BigQueryクライアントの使用
3. リアルタイムダッシュボードの構築（Pythonわずか_7行_）

[New York TimesのCOVIDデータセット](https://www.nytimes.com/interactive/2021/us/covid-cases.html)を使用します。このデータセットはBigQueryで公開データセットとして利用可能です。データセット名は`covid19_nyt.us_counties`で、米国の郡ごとのCOVIDの確認事例と死亡者数の最新情報を含みます。

**前提条件**: このガイドでは[Gradio Blocks](/guides/quickstart/#blocks-more-flexibility-and-control)を使用するので、Blocksクラスに精通していることを確認してください。

## BigQuery資格情報のセットアップ

GradioをBigQueryで使用する前に、BigQuery資格情報を取得し、[BigQuery Pythonクライアント](https://pypi.org/project/google-cloud-bigquery/)で使用する必要があります。既にBigQuery資格情報（`.json`ファイルとして）を持っている場合は、このセクションをスキップできます。持っていない場合は、数分で無料で取得できます。

1. まず、Google Cloudアカウントにログインし、Google Cloud Console（https://console.cloud.google.com/）に移動します。

2. Cloud Consoleで、左上隅のハンバーガーメニューをクリックし、メニューから「API & Services」を選択します。既存プロジェクトがない場合は、作成する必要があります。

3. 次に、「+ Enabled APIs & services」ボタンをクリックし、プロジェクトの特定のサービスを有効にします。「BigQuery API」を検索し、クリックして「Enable」ボタンをクリックします。「Manage」ボタンが表示される場合は、BigQueryはすでに有効になっており、準備完了です。

4. APIs & Servicesメニューで、「Credentials」タブをクリックし、「Create credentials」ボタンをクリックします。

5. 「Create credentials」ダイアログで、「Service account key」を資格情報の種類として選択し、名前を付けます。また、「BigQuery User」などのロールを与えてサービスアカウントに権限を付与します。これによりクエリを実行できます。

6. サービスアカウントを選択した後、「JSON」キータイプを選択し、「Create」ボタンをクリックします。これにより、資格情報を含むJSONキーファイルがコンピュータにダウンロードされます。以下のようになります：

```json
{
	"type": "service_account",
	"project_id": "your project",
	"private_key_id": "your private key id",
	"private_key": "private key",
	"client_email": "email",
	"client_id": "client id",
	"auth_uri": "https://accounts.google.com/o/oauth2/auth",
	"token_uri": "https://accounts.google.com/o/oauth2/token",
	"auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
	"client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/email_id"
}
```

## BigQueryクライアントの使用

資格情報を取得したら、BigQuery Pythonクライアントを使用して資格情報で認証する必要があります。そのために、ターミナルで次のコマンドを実行してBigQuery Pythonクライアントをインストールします：

```bash
pip install google-cloud-bigquery[pandas]
```

pandasアドオンをインストールしていることに注目してください。これはBigQueryデータをpandasデータフレームとして処理するのに役立ちます。クライアントがインストールされたら、次のコードを実行して資格情報で認証できます：

```py
from google.cloud import bigquery

client = bigquery.Client.from_service_account_json("パス/to/key.json")
```

資格情報が認証されたら、BigQuery Pythonクライアントを使用してBigQueryデータセットと対話できます。

以下は、現在の日の時点で最も確認事例の多い上位20の郡を表示するためにBigQueryの`covid19_nyt.us_counties`データセットをクエリする関数の例です：

```py
import numpy as np

QUERY = (
    'SELECT * FROM `bigquery-public-data.covid19_nyt.us_counties` '
    'ORDER BY date DESC,confirmed_cases DESC '
    'LIMIT 20')

def run_query():
    query_job = client.query(QUERY)
    query_result = query_job.result()
    df = query_result.to_dataframe()
    # カラムのサブセットを選択
    df = df[["confirmed_cases", "deaths", "county", "state_name"]]
    # 数値カラムを標準的なnumpy型に変換
    df = df.astype({"deaths": np.int64, "confirmed_cases": np.int64})
    return df
```

## リアルタイムダッシュボードの構築

データをクエリする関数がある場合、Gradioライブラリから`gr.DataFrame`コンポーネントを使用してデータを表形式で表示できます。これはデータを検査し、正しくクエリされていることを確認するのに便利な方法です。

以下は`gr.DataFrame`コンポーネントを使用して結果を表示する方法の例です。`run_query`関数を`gr.DataFrame`に渡すことで、Gradioがページが読み込まれたらすぐにその関数を実行し、結果を表示します。また、`every`キーワード引数を渡すことで、ダッシュボードが1時間ごとに（60*60秒）更新されるように指示します。

```py
import gradio as gr

with gr.Blocks() as demo:
    gr.DataFrame(run_query, every=gr.Timer(60*60))

demo.launch()
```

もしかしたらダッシュボードに可視化を追加したいかもしれません。`gr.ScatterPlot()`コンポーネントを使用して、データを散布図で可視化できます。これにより、事例数と死亡事例などの異なる変数間の関係を確認でき、データを探索し、インサイトを得るのに役立ちます。これもリアルタイムで実行できます。`every`パラメータを渡すことで。

以下は`gr.DataFrame`でデータを表示する際に`gr.ScatterPlot`を使用して可視化する方法の完全な例です：

```py
import gradio as gr

with gr.Blocks() as demo:
    gr.Markdown("# 💉 COVIDダッシュボード（毎時更新）")
    with gr.Row():
        gr.DataFrame(run_query, every=gr.Timer(60*60))
        gr.ScatterPlot(run_query, every=gr.Timer(60*60), x="confirmed_cases",
                        y="deaths", tooltip="county", width=500, height=500)

demo.queue().launch()  # キューイングを有効にしてデモを実行
```
