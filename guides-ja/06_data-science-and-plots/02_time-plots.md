# 時間プロット

時間x軸を持つビジュアライゼーションの作成は一般的なユースケースです。見ていきましょう！

## pd.Dataframeによるプロットの作成

時間プロットには、x軸に日付時刻列が必要です。以下はフライトデータを使用したシンプルな例です：

$code_plot_guide_temporal
$demo_plot_guide_temporal

## 時間による集計

データを時間バケットでビン化したい場合があります。"s"、"m"、"h"、または"d"の文字列サフィックスを使用して、"15m"や"1d"などの`x_bin`を使用します。

$code_plot_guide_aggregate_temporal
$demo_plot_guide_aggregate_temporal

## 日付時刻コンポーネント

`gr.DateTime`を使用して、入力日付時刻データを受け取ることができます。これは、データのx軸範囲を定義するためにプロットとよく連携します。

$code_plot_guide_datetime
$demo_plot_guide_datetime

`gr.DateTime`は完全な日付時刻文字列または`now - [0-9]+[smhd]`形式の省略形を受け取ることができることに注目してください。

x軸を同期したいことがよくあるため、多くの時間プロットがある場合、`DateTimeRange`カスタムコンポーネントは日付時刻プロットのセットを同期させ、プロットの`.select`リスナーも使用して、プロットを同期させたままズームできるようにします。

カスタムコンポーネントであるため、まず`pip install gradio_datetimerange`を実行する必要があります。その後、以下を実行します：

$code_plot_guide_datetimerange
$demo_plot_guide_datetimerange

プロットでズームしてみて、DateTimeRangeがどのように更新されるかを確認してください。すべてのプロットが`x_lim`を同期して更新します。また、このコンポーネントには「Back」リンクがあり、素早くズームイン・アウトできます。

## リアルタイムデータ

多くの場合、静的なDataframeではなく、ライブのリアルタイムデータを扱っています。この場合、`gr.Timer()`でプロットを定期的に更新します。最新のDataframeを取得する`get_data`メソッドがあると仮定します：

```python
with gr.Blocks() as demo:
    timer = gr.Timer(5)
    plot1 = gr.BarPlot(x="time", y="price")
    plot2 = gr.BarPlot(x="time", y="price", color="origin")

    timer.tick(lambda: [get_data(), get_data()], outputs=[plot1, plot2])
```

`every`ショートハンドを使用して、関数値を持つコンポーネントに`Timer`をアタッチすることもできます：

```python
with gr.Blocks() as demo:
    timer = gr.Timer(5)
    plot1 = gr.BarPlot(get_data, x="time", y="price", every=timer)
    plot2 = gr.BarPlot(get_data, x="time", y="price", color="origin", every=timer)
```
