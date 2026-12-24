# Googleスプレッドシートからリアルタイムダッシュボードを作成

Tags: TABULAR, DASHBOARD, PLOTS

[Google Sheets](https://www.google.com/sheets/about/)は、スプレッドシート形式で表形式データを保存する簡単な方法です。Gradioとpandasを使用すると、公開または非公開のGoogle Sheetsからデータを読み取り、表示またはプロットするのが簡単です。このブログ記事では、小さな_リアルタイム_ダッシュボードを構築します。これは、Google Sheetsのデータが更新されるたびに更新されるダッシュボードです。

ダッシュボードの構築自体はGradioを使用してPythonわずか9行で、最終的なダッシュボードは以下のようになります：

<gradio-app space="gradio/line-plot"></gradio-app>

**前提条件**: このガイドでは[Gradio Blocks](/guides/quickstart/#blocks-more-flexibility-and-control)を使用するので、Blocksクラスに精通していることを確認してください。

公開アクセス可能なGoogle Sheetと非公開のGoogle Sheetではプロセスが少し異なります。両方をカバーするので、始めましょう！

## 公開Google Sheets

[`pandas`ライブラリ](https://pandas.pydata.org/)のおかげで、公開Google Sheetからダッシュボードを構築するのは非常に簡単です：

1\. 使用するGoogle SheetsのURLを取得します。そのためには、Google Sheetsに移動し、右上隅の「Share」ボタンをクリックし、次に「Get shareable link」ボタンをクリックします。以下のようなURLが取得できます：

```html
https://docs.google.com/spreadsheets/d/1UoKzzRzOCt-FXLLqDKLbryEKEgllGAQUEJ5qtmmQwpU/edit#gid=0
```

2\. 次に、このURLを変更し、Google SheetsからデータをPandas Dataframeに読み込みます。（以下のコードで、`URL`変数を公開Google SheetのURLに置き換えてください）：

```python
import pandas as pd

URL = "https://docs.google.com/spreadsheets/d/1UoKzzRzOCt-FXLLqDKLbryEKEgllGAQUEJ5qtmmQwpU/edit#gid=0"
csv_url = URL.replace('/edit#gid=', '/export?format=csv&gid=')

def get_data():
    return pd.read_csv(csv_url)
```

3\. データクエリは関数なので、`gr.DataFrame`コンポーネントを使用してリアルタイムで表示したり、`gr.LinePlot`コンポーネントを使用してリアルタイムでプロットするのが簡単です（もちろん、データに応じて、異なるプロットが適切かもしれません）。そのためには、関数をそれぞれのコンポーネントに渡し、コンポーネントを更新したい頻度（秒単位）に基づいて`every`パラメータを設定します。以下がGradioコードです：

```python
import gradio as gr

with gr.Blocks() as demo:
    gr.Markdown("# 📈 リアルタイム折れ線グラフ")
    with gr.Row():
        with gr.Column():
            gr.DataFrame(get_data, every=gr.Timer(5))
        with gr.Column():
            gr.LinePlot(get_data, every=gr.Timer(5), x="Date", y="Sales", y_title="売上（百万ドル）", overlay_point=True, width=500, height=500)

demo.queue().launch()  # キューイングを有効にしてデモを実行
```

これで完了です！5秒ごとに更新され、Google Sheetからデータを引き出すダッシュボードが完成しました。

## 非公開Google Sheets

非公開Google Sheetsの場合、プロセスにはもう少し作業が必要ですが、それほど多くはありません。主な違いは、非公開Google Sheetsへのアクセスを承認するために自身を認証する必要があることです。

### 認証

認証するには、Google Cloudから資格情報を取得する必要があります。[こちらがGoogle Cloud資格情報のセットアップ方法です](https://developers.google.com/workspace/guides/create-credentials)：

1\. まず、Google Cloudアカウントにログインし、Google Cloud Console（https://console.cloud.google.com/）に移動します。

2\. Cloud Consoleで、左上隅のハンバーガーメニューをクリックし、メニューから「API & Services」を選択します。既存プロジェクトがない場合は、作成する必要があります。

3\. 次に、「+ Enabled APIs & services」ボタンをクリックし、プロジェクトの特定のサービスを有効にします。「Google Sheets API」を検索し、クリックして「Enable」ボタンをクリックします。「Manage」ボタンが表示される場合は、Google Sheetsはすでに有効になっており、準備完了です。

4\. APIs & Servicesメニューで、「Credentials」タブをクリックし、「Create credentials」ボタンをクリックします。

5\. 「Create credentials」ダイアログで、「Service account key」を資格情報の種類として選択し、名前を付けます。**サービスアカウントのメールアドレスをメモしてください**

6\. サービスアカウントを選択した後、「JSON」キータイプを選択し、「Create」ボタンをクリックします。これにより、資格情報を含むJSONキーファイルがコンピュータにダウンロードされます。以下のようになります：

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

### クエリ

資格情報`.json`ファイルがある場合、以下のステップを使用してGoogle Sheetをクエリできます：

1\. Google Sheetの右上隅で「Share」ボタンをクリックします。ステップ5の認証セクションのサービスアカウントのメールアドレスでGoogle Sheetsを共有します（このステップが重要です！）。次に、「Get shareable link」ボタンをクリックします。以下のようなURLが取得できます：

```html
https://docs.google.com/spreadsheets/d/1UoKzzRzOCt-FXLLqDKLbryEKEgllGAQUEJ5qtmmQwpU/edit#gid=0
```

2\. [`gspread`ライブラリ](https://docs.gspread.org/en/v5.7.0/)をインストールします。これはPythonで[Google Sheets API](https://developers.google.com/sheets/api/guides/concepts)を簡単に操作できるようにします。ターミナルで実行します：`pip install gspread`

3\. 以下のようにGoogle Sheetからデータを読み取る関数を作成します（`URL`変数を非公開Google SheetのURLに置き換えてください）：

```python
import gspread
import pandas as pd

# Googleで認証し、シートを取得
URL = 'https://docs.google.com/spreadsheets/d/1_91Vps76SKOdDQ8cFxZQdgjTJiz23375sAT7vPvaj4k/edit#gid=0'

gc = gspread.service_account("パス/to/key.json")
sh = gc.open_by_url(URL)
worksheet = sh.sheet1

def get_data():
    values = worksheet.get_all_values()
    df = pd.DataFrame(values[1:], columns=values[0])
    return df

```

4\. データクエリは関数なので、`gr.DataFrame`コンポーネントを使用してリアルタイムで表示したり、`gr.LinePlot`コンポーネントを使用してリアルタイムでプロットするのが簡単です（もちろん、データに応じて、異なるプロットが適切かもしれません）。そのためには、関数をそれぞれのコンポーネントに渡し、コンポーネントを更新したい頻度（秒単位）に基づいて`every`パラメータを設定します。以下がGradioコードです：

```python
import gradio as gr

with gr.Blocks() as demo:
    gr.Markdown("# 📈 リアルタイム折れ線グラフ")
    with gr.Row():
        with gr.Column():
            gr.DataFrame(get_data, every=gr.Timer(5))
        with gr.Column():
            gr.LinePlot(get_data, every=gr.Timer(5), x="Date", y="Sales", y_title="売上（百万ドル）", overlay_point=True, width=500, height=500)

demo.queue().launch()  # キューイングを有効にしてデモを実行
```

これで、5秒ごとに更新され、Google Sheetからデータを引き出すダッシュボードが完成しました。

## 結論

これで完了です！わずか数行のコードで、`gradio`や他のライブラリを使用して公開または非公開のGoogle Sheetからデータを読み取り、リアルタイムダッシュボードで表示およびプロットできます。
