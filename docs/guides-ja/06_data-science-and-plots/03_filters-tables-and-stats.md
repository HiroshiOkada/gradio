# フィルター、テーブル、統計

ダッシュボードはプロットだけでなく構成される可能性があります。ダッシュボードの他の一般的なコンポーネントをいくつか見てみましょう。

## フィルター

標準的なGradioフォームコンポーネントを使用してデータをフィルターできます。イベントリスナーまたは関数として値の構文でこれを実行できます。まず、イベントリスナーのアプローチを見てみましょう：

$code_plot_guide_filters_events
$demo_plot_guide_filters_events

そして、同じデモに対する関数として値のアプローチは以下の通りです。

$code_plot_guide_filters

## テーブルと統計

`gr.DataFrame`と`gr.Label`をダッシュボードに追加して、確かな数値を確認しましょう。

$code_plot_guide_tables_stats
$demo_plot_guide_tables_stats
