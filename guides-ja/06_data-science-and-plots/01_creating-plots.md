# プロットの作成

Gradioは、非常にカスタマイズ可能なダッシュボードを作成するための素晴らしい方法です。Gradioには3つの内蔵プロットコンポーネントがあります：`gr.LinePlot`、`gr.ScatterPlot`、`gr.BarPlot`。すべてのプロットは同じAPIを持っています。設定方法をいくつか見てみましょう。

## pd.Dataframeによるプロットの作成

プロットはpandas Dataframeを入力として受け取ります。プロットは、x軸とy軸を表す列の名前を表す`x`と`y`も受け取ります。以下はシンプルな例です：

$code_plot_guide_line
$demo_plot_guide_line

すべてのプロットは同じAPIを持っているため、これを`gr.ScatterPlot`に置き換えることができます：

$code_plot_guide_scatter
$demo_plot_guide_scatter

Dataframeのy軸列は数値型である必要がありますが、x軸列は文字列、数値、カテゴリ、または日時などの任意のタイプになります。

$code_plot_guide_scatter_nominal
$demo_plot_guide_scatter_nominal

## 色による系列の分割

`color`引数を使用して、プロットを系列に分割できます。

$code_plot_guide_series_nominal
$demo_plot_guide_series_nominal

系列に特定の色を割り当てたい場合は、`color_map`引数を使用します。例えば、`gr.ScatterPlot(..., color_map={'white': '#FF9988', 'asian': '#88EEAA', 'black': '#333388'})`

色列も数値型にすることができます。

$code_plot_guide_series_quantitative
$demo_plot_guide_series_quantitative

## 値の集計

`x_bin`と`y_aggregate`引数を使用して、値をグループに集計できます。x軸が数値型の場合、`x_bin`を提供すると、ヒストグラムスタイルのビン作成が行われます：

$code_plot_guide_aggregate_quantitative
$demo_plot_guide_aggregate_quantitative

x軸が代わりに文字列型の場合、自動的にカテゴリビンとして機能します：

$code_plot_guide_aggregate_nominal
$demo_plot_guide_aggregate_nominal

## 領域の選択

`.select`リスナーを使用して、プロットの領域を選択できます。以下のプロットでクリックしてドラッグし、プロットの一部を選択してください。

$code_plot_guide_selection
$demo_plot_guide_selection

これと`.double_click`リスナーを組み合わせることで、x軸の範囲を設定する`x_lim`を変更し、ズームイン/アウト効果を作成できます：

$code_plot_guide_zoom
$demo_plot_guide_zoom

同じx列を持つ複数のプロットがある場合、イベントリスナーで他のすべてのプロットのx範囲をターゲットにできるため、x軸を同期状態に保つことができます。

$code_plot_guide_zoom_sync
$demo_plot_guide_zoom_sync

## インタラクティブダッシュボードの作成

プロットが他のコンポーネントの関数であるインタラクティブダッシュボードをどのように作成できるかを見てみましょう。

$code_plot_guide_interactive
$demo_plot_guide_interactive

ビジュアライゼーションに表示されるデータをフィルタリングして制御するのは、それほど難しいことではありません！
