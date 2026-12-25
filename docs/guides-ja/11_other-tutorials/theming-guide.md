# テーマング

Tags: THEMES

## はじめに

Gradioには、アプリの外観とフィーリングをカスタマイズできるビルトインのテーマングエンジンがあります。さまざまなテーマから選択するか、独自に作成できます。これを行うには、`Blocks`または`Interface`の`launch()`メソッドに`theme=`kwargを渡します。例えば：

```python
with gr.Blocks() as demo:
    ... # ここにコードを記述
demo.launch(theme=gr.themes.Soft())
    ...
```

<div class="wrapper">
<iframe
	src="https://gradio-theme-soft.hf.space?__theme=light"
	frameborder="0"
></iframe>
</div>

Gradioには、`gr.themes.*`からロードできるプリビルドテーマのセットが含まれています。これらは以下の通りです：

* `gr.themes.Base()` - `"base"`テーマは、プライマリカラーを青に設定しますが、それ以外 minimal なスタイリングで、新しいカスタムテーマを作成するためのベースとして特に有用です。
* `gr.themes.Default()` - `"default"` Gradio 5テーマは、鮮やかなオレンジのプライマリカラーとグレーのセカンダリカラーを持っています。
* `gr.themes.Origin()` - `"origin"`テーマは、Gradio 4スタイリングに最も似ています。特にライトモードでは、色はGradio 5デフォルトテーマよりも抑制されています。
* `gr.themes.Citrus()` - `"citrus"`テーマは、黄色のプライマリカラーを使用し、フォーカスされているフォーム要素を強調表示し、ボタンがクリックされたときに楽しい3D効果を備えています。
* `gr.themes.Monochrome()` - `"monochrome"`テーマは、黒のプライマリカラーと白のセカンダリカラーを使用し、セリフスタイルのフォントを使用して、白黒新聞の外観を与えます。
* `gr.themes.Soft()` - `"soft"`テーマは、紫のプライマリカラーと白のセカンダリカラーを使用します。また、ボタンとフォーム要素の周りのボーダー半径を増やし、ラベルを強調表示します。
* `gr.themes.Glass()` - `"glass"`テーマは、青のプライマリカラーと半透明のグレーのセカンダリカラーを持っています。また、ガラスのような効果を作成するために垂直グラデーションを使用します。
* `gr.themes.Ocean()` - `"ocean"`テーマは、青緑のプライマリカラーとグレーのセカンダリカラーを持っています。また、特にボタンや一部のフォーム要素に水平グラデーションを使用します。

これらの各テーマは、数百のCSS変数に値を設定します。独自のテーマの開始点としてプリビルドテーマを使用することも、ゼロから独自に作成することもできます。各アプローチを見ていきましょう。

## テーマビルダーの使用

テーマを構築する最も簡単な方法は、テーマビルダーを使用することです。テーマビルダーをローカルで起動するには、次のコードを実行します：

```python
import gradio as gr

gr.themes.builder()
```

$demo_theme_builder

上のSpacesで実行されているテーマビルダーを使用できますが、`gr.themes.builder()`を介してローカルで起動するはるかに高速です。

テーマビルダーで値を編集すると、アプリはリアルタイムで更新をプレビューします。作成したテーマを生成するコードをダウンロードして、任意のGradioアプリで使用できます。

このガイドの残りの部分では、プログラムでテーマを構築する方法について説明します。

## コンストラクタによるテーマの拡張

各テーマには数百のCSS変数がありますが、これらのほとんどの変数の値は、各プリビルドテーマのコンストラクタを介して設定できる8つの核心変数から取得されます。これらの8つの引数を変更することで、アプリの外観を迅速に変更できます。

### コアカラー

最初の3つのコンストラクタ引数は、テーマの色を設定し、`gradio.themes.Color`オブジェクトです。内部では、これらのColorオブジェクトは、50、100、200...、800、900、950の明るさ値を持つ単一色のパレットを保持します。他のCSS変数は、この3つの色から派生します。

3つの色のコンストラクタ引数は以下の通りです：

- `primary_hue`: これがテーマで注意を引く色です。デフォルトのテーマでは、これは`gradio.themes.colors.orange`に設定されています。
- `secondary_hue`: これがテーマのセカンダリ要素に使用される色です。デフォルトのテーマでは、これは`gradio.themes.colors.blue`に設定されています。
- `neutral_hue`: これがテキストや他の中性要素に使用される色です。デフォルトのテーマでは、これは`gradio.themes.colors.gray`に設定されています。

文字列ショートカットを使用して、これらの値を変更できます。例えば：

```python
with gr.Blocks() as demo:
    ... # ここにコードを記述
demo.launch(theme=gr.themes.Default(primary_hue="red", secondary_hue="pink"))
    ...
```

または、以下のように`Color`オブジェクトを直接使用できます：

```python
with gr.Blocks() as demo:
    ... # ここにコードを記述
demo.launch(theme=gr.themes.Default(primary_hue=gr.themes.colors.red, secondary_hue=gr.themes.colors.pink))
```

<div class="wrapper">
<iframe
	src="https://gradio-theme-extended-step-1.hf.space?__theme=light"
	frameborder="0"
></iframe>
</div>

定義済みの色は以下の通りです：

- `slate`
- `gray`
- `zinc`
- `neutral`
- `stone`
- `red`
- `orange`
- `amber`
- `yellow`
- `lime`
- `green`
- `emerald`
- `teal`
- `cyan`
- `sky`
- `blue`
- `indigo`
- `violet`
- `purple`
- `fuchsia`
- `pink`
- `rose`

独自のカスタム`Color`オブジェクトを作成し、渡すこともできます。

### コアサイズ

次の3つのコンストラクタ引数は、テーマのサイズを設定し、`gradio.themes.Size`オブジェクトです。内部では、これらのSizeオブジェクトは、`xxs`から`xxl`までのピクセルサイズ値を保持します。他のCSS変数は、この3つのサイズから派生します。

- `spacing_size`: これは、要素内のパディングと要素間のスペーシングを設定します。デフォルトのテーマでは、これは`gradio.themes.sizes.spacing_md`に設定されています。
- `radius_size`: これは、要素の角の丸みを設定します。デフォルトのテーマでは、これは`gradio.themes.sizes.radius_md`に設定されています。
- `text_size`: これは、テキストのフォントサイズを設定します。デフォルトのテーマでは、これは`gradio.themes.sizes.text_md`に設定されています。

文字列ショートカットを使用して、これらの値を変更できます。例えば：

```python
with gr.Blocks() as demo:
    ... # ここにコードを記述
demo.launch(theme=gr.themes.Default(spacing_size="sm", radius_size="none"))
    ...
```

または、以下のように`Size`オブジェクトを直接使用できます：

```python
with gr.Blocks() as demo:
    ... # ここにコードを記述
demo.launch(theme=gr.themes.Default(spacing_size=gr.themes.sizes.spacing_sm, radius_size=gr.themes.sizes.radius_none))
    ...
```

<div class="wrapper">
<iframe
	src="https://gradio-theme-extended-step-2.hf.space?__theme=light"
	frameborder="0"
></iframe>
</div>

定義済みのサイズオブジェクトは以下の通りです：

- `radius_none`
- `radius_sm`
- `radius_md`
- `radius_lg`
- `spacing_sm`
- `spacing_md`
- `spacing_lg`
- `text_sm`
- `text_md`
- `text_lg`

独自のカスタム`Size`オブジェクトを作成し、渡すこともできます。

### コアフォント

最後の2つのコンストラクタ引数は、テーマのフォントを設定します。フォールバックを指定するために、これらの引数のそれぞれにフォントのリストを渡すことができます。文字列を提供すると、システムフォントとしてロードされます。`gradio.themes.GoogleFont`を提供すると、フォントはGoogle Fontsからロードされます。

- `font`: これは、テーマのプライマリフォントを設定します。デフォルトのテーマでは、これは`gradio.themes.GoogleFont("IBM Plex Sans")`に設定されています。
- `font_mono`: これは、テーマのモノスペースフォントを設定します。デフォルトのテーマでは、これは`gradio.themes.GoogleFont("IBM Plex Mono")`に設定されています。

以下のように、これらの値を変更できます：

```python
with gr.Blocks() as demo:
    ... # ここにコードを記述
demo.launch(theme=gr.themes.Default(font=[gr.themes.GoogleFont("Inconsolata"), "Arial", "sans-serif"]))
    ...
```

<div class="wrapper">
<iframe
	src="https://gradio-theme-extended-step-3.hf.space?__theme=light"
	frameborder="0"
></iframe>
</div>

### カスタムCSS

テーマ変数で提供されるもの以上のスタイリングの場合、`custom_css`属性を介してカスタムCSSを追加できます。このCSSはテーマにバンドルされるため、Hubからテーマをアップロードまたはダウンロードする際に含まれます。

```python
theme = gr.themes.Default()
theme.custom_css = """
button.primary {
    background: linear-gradient(135deg, var(--primary-400), var(--primary-600));
    transition: transform 0.15s ease, box-shadow 0.15s ease;
}
button.primary:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px color-mix(in srgb, var(--primary-500) 40%, transparent);
}
"""

with gr.Blocks(theme=theme) as demo:
    gr.Textbox(label="入力")
    gr.Button("送信", variant="primary")
demo.launch()
```

## `.set()`によるテーマの拡張

テーマがロードされた後にCSS変数の値を変更することもできます。これを行うには、CSS変数にアクセスするために、テーマオブジェクトの`.set()`メソッドを使用します。例えば：

```python
theme = gr.themes.Default(primary_hue="blue").set(
    loader_color="#FF0000",
    slider_color="#FF0000",
)

with gr.Blocks() as demo:
    ... # ここにコードを記述
demo.launch(theme=theme)
```

上記の例では、全体の`primary_color`が青のパレットを使用しているにもかかわらず、`loader_color`および`slider_color`変数を`#FF0000`に設定しました。この方法で、テーマで定義されている任意のCSS変数を設定できます。

IDEの型ヒントは、これらの変数をナビゲートするのに役立ちます。CSS変数が非常に多いため、これらの変数がどのように名前が付けられ、整理されているかを見てみましょう。

### CSS変数の命名規則

CSS変数名は、`button_primary_background_fill_hover_dark`のようにかなり長くなることがあります！ただし、一般的な命名規則に従っており、何を行うか、探している変数を見つけるかが理解しやすいです。アンダースコアで区切られ、変数名は以下で構成されます：

1. 対象要素、例えば`button`、`slider`、または`block`。
2. 対象要素のタイプまたはサブ要素、例えば`button_primary`、または`block_label`。
3. プロパティ、例えば`button_primary_background_fill`、または`block_label_border_width`。
4. 関連する状態、例えば`button_primary_background_fill_hover`。
5. ダークモードで値が異なる場合、サフィックス`_dark`。例えば、`input_border_color_focus_dark`。

もちろん、多くのCSS変数名はこれよりも短く、`table_border_color`、または`input_shadow`などです。

### CSS変数の整理

数百のCSS変数がありますが、すべてが個別の値を持つ必要はありません。コア変数のセットを参照し、互いを参照することによって値を取得します。これにより、数変数を変更するだけでテーマの外観全体を変更でき、変更したい個々の要素によりきめ細かい制御も得られます。

#### コア変数の参照

コアコンストラクタ変数のいずれかを参照するには、変数名の前にアスタリスクを付けます。コア色を参照するには、`*primary_`、`*secondary_`、または`*neutral_`プレフィックスを使用し、明るさ値を続けます。例えば：

```python
theme = gr.themes.Default(primary_hue="blue").set(
    button_primary_background_fill="*primary_200",
    button_primary_background_fill_hover="*primary_300",
)
```

上記の例では、`button_primary_background_fill`および`button_primary_background_fill_hover`変数を`*primary_200`および`*primary_300`に設定しました。これらの変数は、青のプライマリカラースケールの200および300の明るさ値に設定されます。

同様に、コアサイズを参照するには、`*spacing_`、`*radius_`、または`*text_`プレフィックスを使用し、サイズ値を続けます。例えば：

```python
theme = gr.themes.Default(radius_size="md").set(
    button_primary_border_radius="*radius_xl",
)
```

上記の例では、`button_primary_border_radius`変数を`*radius_xl`に設定しました。この変数は、中程度の半径サイズ範囲の`xl`設定に設定されます。

#### 他の変数の参照

変数は、互いを参照することもできます。例えば、以下の例を参照してください：

```python
theme = gr.themes.Default().set(
    button_primary_background_fill="#FF0000",
    button_primary_background_fill_hover="#FF0000",
    button_primary_border="#FF0000",
)
```

これらの値を共通の色に設定するのは少し面倒です。代わりに、`button_primary_background_fill`変数を`button_primary_background_fill_hover`および`button_primary_border`変数で`*`プレフィックスを使用して参照できます。

```python
theme = gr.themes.Default().set(
    button_primary_background_fill="#FF0000",
    button_primary_background_fill_hover="*button_primary_background_fill",
    button_primary_border="*button_primary_background_fill",
)
```

これで、`button_primary_background_fill`変数を変更すると、`button_primary_background_fill_hover`および`button_primary_border`変数も自動的に更新されます。

これは、テーマを共有する予定の場合に特に有用です。変数を変更せずに、テーマを変更するのが簡単になります。

ダークモード変数は、自動的に互いを参照することに注目してください。例えば：

```python
theme = gr.themes.Default().set(
    button_primary_background_fill="#FF0000",
    button_primary_background_fill_dark="#AAAAAA",
    button_primary_border="*button_primary_background_fill",
    button_primary_border_dark="*button_primary_background_fill_dark",
)
```

`button_primary_border_dark`は、`button_primary_background_fill_dark`から値を取得します。ダークモードは常に、変数のダークバージョンから取得するためです。

## CSS変数のリファレンス

利用可能なすべてのCSS変数の完全なリストについては、[CSS変数のリファレンス](/main/guides/css-variables-reference)を参照してください。

## 完全なテーマの作成

ゼロからテーマを作成したいと思うかもしれません！ステップごとに説明します - 参照のためにプリビルドテーマのソースをgradioソースリポジトリで見ることができます - [こちらがMonochromeテーマのソース](https://github.com/gradio-app/gradio/blob/main/gradio/themes/monochrome.py)です。

新しいテーマクラスは`gradio.themes.Base`から継承します。これは、多くの便利なデフォルトを設定するテーマです。`Seafoam`というダミーツームを作成するシンプルなデモを作成し、それを使用するシンプルなアプリを作成しましょう。

$code_theme_new_step_1

<div class="wrapper">
<iframe
	src="https://gradio-theme-new-step-1.hf.space?__theme=light"
	frameborder="0"
></iframe>
</div>

Baseテーマは非常にベーシックで、プライマリカラーとして`gr.themes.Blue`を使用します。プライマリボタンと読み込みアニメーションの両方が青であることに注目してください。アプリのコア引数のデフォルトを変更しましょう。コンストラクタをオーバーライドし、コアコンストラクタ引数の新しいデフォルトを渡します。

`gr.themes.Emerald`をプライマリカラーとして使用し、セカンダリおよび中性ハズを`gr.themes.Blue`に設定します。`text_lg`を使用してテキストを大きくします。デフォルトフォントとしてGoogle Fontsからロードされる`Quicksand`を使用します。

$code_theme_new_step_2

<div class="wrapper">
<iframe
	src="https://gradio-theme-new-step-2.hf.space?__theme=light"
	frameborder="0"
></iframe>
</div>

プライマリボタンと読み込みアニメーションが今緑色になっているのがわかりますか？これらのCSS変数は、`primary_hue`変数に結合されています。

テーマをもう少し直接変更しましょう。`set()`メソッドを呼び出して、CSS変数値を明示的に上書きします。任意のCSSロジックを使用し、`*`プレフィックスを使用してコアコンストラクタ引数を参照できます。

$code_theme_new_step_3

<div class="wrapper">
<iframe
	src="https://gradio-theme-new-step-3.hf.space?__theme=light"
	frameborder="0"
></iframe>
</div>

今、私たちのテーマがどれだけ楽しく見えるか見てみましょう！数変数変更するだけで、テーマが全く異なる見た目になります。

[他のプリビルドテーマのソースコード](https://github.com/gradio-app/gradio/blob/main/gradio/themes)を探索して、それらがベーステーマをどのように変更したかを見ると役立つかもしれません。ブラウザのインスペクターを使用して、UIから要素を選択し、スタイルパネルでどのようなCSS変数が使用されているかを見るのも便利です。

## テーマの共有

テーマを作成したら、HuggingFace Hubにアップロードして、他の人が表示、使用、構築できるようにできます！

### テーマのアップロード

テーマをアップロードするには、2つの方法があります。クラスインスタンス経由またはコマンドライン経由。以前作成した`seafoam`テーマを使用して、両方を説明します。

- クラスインスタンス経由

各テーマインスタンスには、HuggingFace Hubにテーマをアップロードするために使用できる`push_to_hub`というメソッドがあります。

```python
seafoam.push_to_hub(repo_name="seafoam",
                    version="0.0.1",
					token="<token>")
```

- コマンドライン経由

まず、テーマをディスクに保存します

```python
seafoam.dump(filename="seafoam.json")
```

その後、`upload_theme`コマンドを使用します：

```bash
upload_theme\
"seafoam.json"\
"seafoam"\
--version "0.0.1"\
--token "<token>"
```

テーマをアップロードするには、HuggingFaceアカウントを持ち、[アクセストークン](https://huggingface.co/docs/huggingface_hub/quick-start#login)を`token`引数として渡す必要があります。ただし、[HuggingFaceコマンドライン](https://huggingface.co/docs/huggingface_hub/quick-start#login)（`gradio`と一緒にインストールされます）を介してログインしている場合、`token`引数を省略できます。

`version`引数を使用して、テーマの有効な[セマンティックバージョニング](https://www.geeksforgeeks.org/introduction-semantic-versioning/)文字列を指定できます。これにより、ユーザーはアプリで使用するテーマのバージョンを指定できます。また、以前に作成されたアプリの外観を変更することを心配せずに、テーマの更新を公開することもできます。`version`引数はオプションです。省略すると、次のパッチバージョンが自動的に適用されます。

### テーマプレビュー

`push_to_hub`または`upload_theme`を呼び出すと、テーマアセットが[HuggingFaceスペース](https://huggingface.co/docs/hub/spaces-overview)に保存されます。

例えば、落ち着いたseafoamテーマのテーマプレビューは这里にあります：[落ち着いたseafoamプレビュー](https://huggingface.co/spaces/shivalikasingh/calm_seafoam)。

<div class="wrapper">
<iframe
	src="https://shivalikasingh-calm-seafoam.hf.space/?__theme=light"
	frameborder="0"
></iframe>
</div>

### テーマの発見

Gradioウェブサイトの[テーマギャラリー](https://gradio.app/themes/gallery)は、すべての公式およびコミュニティテーマを表示します。検索し、公式またはコミュニティテーマでフィルタリングでき、各テーマの色、フォント、ライブデモをプレビューできます。

コミュニティテーマは、HuggingFaceの[gradio/theme-gallery](https://huggingface.co/datasets/gradio/theme-gallery)データセットから取得されます。ギャラリーにテーマを追加するには、`manifest.json`にテーマのメタデータを追加して、そのデータセットにプルリクエストを開きます。

### ダウンロード

Hubからテーマを使用するには、`ThemeClass`の`from_hub`メソッドを使用して、アプリに渡します：

```python
my_theme = gr.Theme.from_hub("gradio/seafoam")

with gr.Blocks() as demo:
    ... # ここにコードを記述
demo.launch(theme=my_theme)
```

また、テーマ文字列を`Blocks`または`Interface`の`launch()`メソッドに直接渡すこともできます（例：`demo.launch(theme="gradio/seafoam")`）

セマンティックバージョニング式を使用して、アプリをアップストリームテーマのバージョンに固定できます。

例えば、以下は、`seafoam`リポジトリからロードしたテーマが`0.0.1`から`0.1.0`の間のバージョンであることを保証します：

```python
with gr.Blocks() as demo:
    ... # ここにコードを記述
demo.launch(theme="gradio/seafoam@>=0.0.1,<0.1.0")
    ....
```

### バージョン互換性

`theme.dump()`でテーマを保存するか、`theme.push_to_hub()`でアップロードすると、現在のGradioバージョンが自動的に追加されます。異なるメジャーまたはマイナーバージョンのGradioで作成されたテーマを誰かがロードすると、警告が表示されます：

```
UserWarning: このテーマはGradio 5.0.0용으로作成されましたが、Gradio 5.1.0を使用しています。一部のスタイルは期待どおりに機能しない可能性があります。
```

これにより、CSS変数がGradioバージョン間で変更された可能性がある場合に、予期しないスタイリング問題を防止するのに役立ちます。パッチバージョンの違い（例：5.0.0対5.0.1）は警告をトリガーしません。

独自のテーマを作成して楽しんでください！自慢できるものを作ったら、Hubにアップロードして世界と共有してください！
[Twitter](https://twitter.com/gradio)で私たちにタグ付けすれば、テーマを宣伝できます！

<style>
.wrapper {
    position: relative;
    padding-bottom: 56.25%;
    padding-top: 25px;
    height: 0;
}
.wrapper iframe {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
}
</style>
