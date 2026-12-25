# マップにPlotコンポーネントを使用する方法

Tags: PLOTS, MAPS

## はじめに

このガイドでは、`gradio.Plot`コンポーネントを使用して、Gradioで地図上に地理データをプロットする方法を説明します。Gradio `Plot`コンポーネントはMatplotlib、Bokeh、Plotlyと連携します。このガイドではPlotlyを使用して進めます。Plotlyを使用すると、開発者は地理データであらゆる種類の地図を簡単に作成できます。例については[こちら](https://plotly.com/python/maps/)をご覧ください。

## 概要

ニューヨーク市のAirbnbデータセットを使用します。このデータセットはkaggleで[こちら](https://www.kaggle.com/datasets/dgomonov/new-york-city-airbnb-open-data)でホストされています。より簡単な使用とダウンロードのために、Hugging Face Hubにデータセットとしてアップロードしました[こちら](https://huggingface.co/datasets/gradio/NYC-Airbnb-Open-Data)。このデータを使用して、地図出力上にAirbnbの場所をプロットし、価格と場所に基づいてフィルタリングできるようにします。以下が構築するデモです。⚡️

$demo_map_airbnb

## ステップ1 - CSVデータの読み込み 💾

Hugging Face HubからAirbnb NYCデータを読み込むことから始めましょう。

```python
from datasets import load_dataset

dataset = load_dataset("gradio/NYC-Airbnb-Open-Data", split="train")
df = dataset.to_pandas()

def filter_map(min_price, max_price, boroughs):
    new_df = df[(df['neighbourhood_group'].isin(boroughs)) &
            (df['price'] > min_price) & (df['price'] < max_price)]
    names = new_df["name"].tolist()
    prices = new_df["price"].tolist()
    text_list = [(names[i], prices[i]) for i in range(0, len(names))]
```

上記のコードでは、まずCSVデータをpandasデータフレームに読み込みます。まず、Gradioアプリの予測関数として使用する関数を定義することから始めましょう。この関数は、最小価格と最大価格の範囲、および結果のマップをフィルタリングする郡のリストを受け取ります。渡された値（`min_price`、`max_price`、および`boroughs`のリスト）を使用してデータフレームをフィルタリングし、`new_df`を作成できます。次に、地図上にラベルとして使用する各Airbnbの名前と価格の`text_list`を作成します。

## ステップ2 - 地図の図 🌐

Plotlyは地図との作業が容易です。以下で地図の図をどのように作成できるかを見てみましょう。

```python
import plotly.graph_objects as go

fig = go.Figure(go.Scattermapbox(
            customdata=text_list,
            lat=new_df['latitude'].tolist(),
            lon=new_df['longitude'].tolist(),
            mode='markers',
            marker=go.scattermapbox.Marker(
                size=6
            ),
            hoverinfo="text",
            hovertemplate='<b>名前</b>: %{customdata[0]}<br><b>価格</b>: $%{customdata[1]}'
        ))

fig.update_layout(
    mapbox_style="open-street-map",
    hovermode='closest',
    mapbox=dict(
        bearing=0,
        center=go.layout.mapbox.Center(
            lat=40.67,
            lon=-73.90
        ),
        pitch=0,
        zoom=9
    ),
)
```

上記では、緯度と経度のリストを渡してMapbox上に散布図を作成します。また、各マーカーにホバーしたときに表示される追加情報として、名前と価格のカスタムデータも渡します。次に`update_layout`を使用して、ズームや中央配置など、他の地図設定を指定します。

MapboxとPlotlyを使用した散布図については[こちら](https://plotly.com/python/scattermapbox/)で詳細をご覧ください。

## ステップ3 - Gradioアプリ ⚡️

`gr.Number`コンポーネント2つと`gr.CheckboxGroup`を使用して、アプリのユーザーが価格範囲と郡の場所を指定できるようにします。次に、以前に作成したPlotly + Mapbox地図の出力として`gr.Plot`コンポーネントを使用します。

```python
with gr.Blocks() as demo:
    with gr.Column():
        with gr.Row():
            min_price = gr.Number(value=250, label="最低価格")
            max_price = gr.Number(value=1000, label="最高価格")
        boroughs = gr.CheckboxGroup(choices=["Queens", "Brooklyn", "Manhattan", "Bronx", "Staten Island"], value=["Queens", "Brooklyn"], label="郡を選択：")
        btn = gr.Button(value="フィルターを更新")
        map = gr.Plot()
    demo.load(filter_map, [min_price, max_price, boroughs], map)
    btn.click(filter_map, [min_price, max_price, boroughs], map)
```

`gr.Column`と`gr.Row`を使用してこれらのコンポーネントを配置し、デモが最初に読み込まれたときと「フィルターを更新」ボタンがクリックされたときのイベントトリガーを追加して、新しいフィルターでマップを更新します。

これが完全なデモコードの外観です：

$code_map_airbnb

## ステップ4 - デプロイ 🤗

上記のコードを実行すると、アプリがローカルで実行を開始します。`launch`に`share=True`パラメータを渡すことで、一時的な共有リンクも取得できます。

しかし、永続的なデプロイメントソリューションが欲しい場合はどうすればよいでしょうか？Gradioアプリを無料のHuggingFace Spacesプラットフォームにデプロイしましょう。

Spacesをまだ使用したことがない場合は、前のガイド[こちら](/using_hugging_face_integrations)に従ってください。

## 結論 🎉

これで完了です！これだけです -- マップデモを構築するために必要なすべてコードです。

デモへのリンク[Mapデモ](https://huggingface.co/spaces/gradio/map_airbnb)と[完全なコード](https://huggingface.co/spaces/gradio/map_airbnb/blob/main/run.py)（Hugging Faceスペース上）はこちらです。
