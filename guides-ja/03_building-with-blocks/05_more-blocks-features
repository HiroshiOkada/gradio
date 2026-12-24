# Blocksのその他の機能

## 例

`gr.Interface`と同様に、`gr.Blocks`を扱う際にも関数のために例を追加できます。この場合、他のコンポーネントをインスタンス化するのと同じ方法で`gr.Examples`をインスタンス化します。`gr.Examples`のコンストラクタには、2つの必須引数があります：

- `examples`: 例のネストされたリスト。外側のリストは例で構成され、各内側のリストは各入力コンポーネントに対応する入力を構成します
- `inputs`: 例がクリックされた際に埋めるべきコンポーネント、またはコンポーネントのリスト

また、[`gr.Interface`のキャッシュAPI](https://www.gradio.app/guides/more-on-examples)と同様に、`cache_examples=True`または`cache_examples='lazy'`を設定できます。その場合、2つの追加引数を指定する必要があります：

- `outputs`: 例の出力に対応するコンポーネント、またはコンポーネントのリスト
- `fn`: 例に対応する出力を生成するために実行する関数

`gr.Blocks`アプリで`gr.Examples`を使用する方法の例を示します：

$code_calculator_blocks
$demo_calculator_blocks

**注**: 例をクリックすると、入力コンポーネントの値が例の値に更新されるだけでなく、コンポーネントの設定もコンポーネントを構築したプロパティに巻き戻されます。これにより、設定が変更されていても、例がコンポーネントと互換性があることが保証されます。

## イベントの連続実行

`gr.Timer()`オブジェクトを使用して、固定されたスケジュールでイベントを実行できます。これは、タイマーの`tick`イベントが発火したときにイベントを実行します。以下のコードを参照してください：

```python
with gr.Blocks as demo:
    timer = gr.Timer(5)
    textbox = gr.Textbox()
    textbox2 = gr.Textbox()
    timer.tick(set_textbox_fn, textbox, textbox2)
```

これを使用して、直接コンポーネントの`every=`パラメータにも使用できます。コンポーネントの値が関数の場合：

```python
with gr.Blocks as demo:
    timer = gr.Timer(5)
    textbox = gr.Textbox()
    textbox2 = gr.Textbox(set_textbox_fn, inputs=[textbox], every=timer)
```

以下は、現在の日付時刻を印刷し、定期的にランダムな数値も印刷するデモの例です！

$code_timer_simple
$demo_timer_simple

## イベントデータの収集

イベントリスナー関数の引数に関連するイベントデータクラスを型ヒントとして追加することで、イベントに関する特定のデータを収集できます。

例えば、`.select()`のイベントデータは`gradio.SelectData`引数で型ヒント付けできます。このイベントは、ユーザーがトリガーコンポーネントの一部分を選択したときにトリガーされ、イベントデータにはユーザーが具体的に何を選択したかについての情報を含みます。例えば、ユーザーが`Textbox`で特定の単語を選択した場合、`Image`で特定のピクセルを選択した場合、`Gallery`で特定の画像を選択した場合、または`DataFrame`で特定のセルを選択した場合、イベントデータ引数には具体的な選択情報を含みます。

`SelectData`には、選択された値と選択が発生したインデックスが含まれます。`Textbox`で選択されたテキストを示すシンプルな例を示します。

```python
import gradio as gr

with gr.Blocks() as demo:
    textbox = gr.Textbox("The quick brown fox jumped.")
    selection = gr.Textbox()

    def get_selection(select_evt: gr.SelectData):
        return select_evt.value

    textbox.select(get_selection, None, selection)
```

以下の2人用 Tic-Tac-Toe デモでは、ユーザーは`DataFrame`内のセルを選択して手を打つことができます。イベントデータ引数には、選択された具体的なセルに関する情報が含まれています。まず、セルが空かどうかを確認し、その後、ユーザーの手でセルを更新できます。

$code_tictactoe
$demo_tictactoe

## コンポーネントプロパティへのアクセス

イベントデータはイベントについて教えてくれます。時には、画像のもう半分、つまりコンポーネント自体の現在の状態を知りたい場合があります。コンポーネント自身のクラスで引数を型ヒント付けすることで、それを得ることができます。

パラメータがコンポーネントタイプで注釈されている場合、受け取る引数はコンポーネントの値ではなく、イベントが発火した瞬間のブラウザにあるものと同じ、すべての現在のプロパティを持つオブジェクトです。

```python
import gradio as gr

with gr.Blocks() as demo:
    number = gr.Number(value=5, minimum=0, maximum=10)
    output = gr.Textbox()

    def describe(x: gr.Number):
        return f"{x.value} (allowed range: {x.minimum} to {x.maximum})"

    gr.Button("Describe").click(describe, number, output)
```

コンポーネントはまだ入力として渡す必要があり、注釈は`gr.Number`や`gr.Model3D`などのコンポーネントクラスである必要があります。`gr.Accordion`のようなレイアウトクラスは、この方法でプロパティを保持しません。

これは、ユーザーがイベントをトリガーせずに変更できるプロパティに最も役立ちます。バックエンドはそれについて知る方法がありません。`gr.Model3D`の良い例です：`camera_position`は、ユーザーが回転およびズームする際にカメラを追跡するため、実際に quelqu'un が目を見ているビューを読むことができます。

以下のデモは、`gr.Model3D`を受け取り、`gr.Image`を返す`gr.Interface`です。モデルを回転・ズームし、[送信]ボタンを押すと、関数は注釈付き引数から`camera_position`を読み取り、同じ視点からモデルを撮影します。他に配線されたものは何もありません：ビューポートはパラメータが`gr.Model3D`で注釈されていること純粋にもたらされます。

$code_model3d_camera_position
$demo_model3d_camera_position

この方法でユーザーを追跡する他のプロパティには、`gr.ImageSlider`の`slider_position`、`gr.Gallery`の`selected_index`、`gr.Audio`と`gr.Video`の`playback_position`が含まれます。

## バリデーション

特定のアプリでは、使用する前に入力を検証することが重要です。これはメインのイベント関数で行うこともできますが、イベントはタスク専用の`validator`関数もサポートしています。

この機能により、以下の理由で、メイン関数にこのロジックを配置するよりもはるかに優れたユーザー体験が可能になります：

- 入力検証は即時に行われ、キューをバイパスして、エンドユーザーにほぼ瞬時のフィードバックを与えます。
- `validator`関数から返される検証エラーは、UIで異なる方法で表示されます。
- バリデーション関数により、より細かな制御が可能です。一般的な例外を発生させるのではなく、各入力ごとに検証メッセージとステータスを返すことができます。

`validator`キーワード引数は、各入力で`gr.validate`オブジェクトを返す関数である必要があります。`gr.validate`は2つの引数を受け取ります：

- `is_valid` - 入力が有効かどうか
- `message` - 検証が失敗した場合に表示されるメッセージ

以下のデモでは、各入力に対して検証ステータスを返すことで、ユーザーに表示できるより細かな情報があることがわかります。

$code_validator_simple
$demo_validator_simple
