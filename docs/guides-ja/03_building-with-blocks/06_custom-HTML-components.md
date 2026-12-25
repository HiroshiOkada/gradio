# `gr.HTML`によるカスタムコンポーネント

アプリでカスタムHTMLを作成したい場合は、`gr.HTML`コンポーネントを使用します。以下は基本的な「HTMLのみ」の例です：

```python
gr.HTML(value="<h1>Hello World!</h1>")
```

htmlテンプレートを使用してHTMLを整理することもできます。以下の例を見てみましょう：

```python
gr.HTML(value="John", html_template"<h1>Hello, {{value}}!</h1><p>${value.length} letters</p>")
```

"John"はテンプレートに注入されると`value`になり、以下の結果になります：

```html
<h1>Hello, John!</h1><p>4 letters</p>
```

`${}`のカスタムJavaScript式と`{{}}`のHandlebarsテンプレート構文の2つのタイプをサポートしていることに注目してください。テンプレートで両方、またはどちらか一方を使用できます。`${}`は完全にカスタムなJSロジックを可能にし、Handlebarsはループと条件のための構造化されたテンプレートを提供します。

アイテムリストを表示するための別の例を見てみましょう：

```python
gr.HTML(value=["apple", "banana", "cherry"], html_templates="""
    <h1>${value.length} fruits:</h1>
    <ul>
      {{#each value}}
        <li>{{this}}</li>
      {{/each}}
    </ul>
""")
```

デフォルトでは、gr.HTMLのコンテンツにはGradioテーマに合わせるためのいくつかのCSSスタイルが適用されます。`apply_default_css=False`でこれを無効にできます。次の例に示すように、`css_template`引数を通じて独自のカスタムCSSスタイルを提供することもできます。

`gr.HTML`を使用してシンプルなスターRatingコンポーネントを構築し、その後、より多くの機能で拡張してみましょう。

$code_star_rating_simple
$demo_star_rating_simple

`css_template`引数を使用して、`gr.HTML`コンポーネント内のHTMLにスタイルを当てるカスタムCSSを追加する方法に注目してください。

値を更新したときにテンプレートがどのように自動的に更新されるかを見てみましょう。

$code_star_rating_templates
$demo_star_rating_templates

`value`だけでなく追加のpropを`html_template`に渡したい場合もあります。単にこれらのpropをテンプレートに追加し、`gr.HTML`コンポーネントにkwargsとして渡します。例えば、スターレーティングコンポーネントに`size`と`max_stars`のpropを追加しましょう。

$code_star_rating_props
$demo_star_rating_props

`html_template`と`css_template`の両方がこれらの追加のpropをフォーマットできる方法に注目してください。また、これらのpropのいずれかをGradioのイベントリスナーを介して更新できる方法にも注目してください。

## イベントのトリガーとカスタム入力コンポーネント

`gr.HTML`コンポーネントは、イベントをトリガーすることでカスタム入力コンポーネントを作成するためにも使用できます。コンポーネントが読み込まれたときに実行されるJavaScriptコード`js_on_load`を提供します。このコードは、Gradioがリスンできるイベントをトリガーするための`trigger`関数と、`value`を含むコンポーネントのすべてのpropにアクセスできる`props`オブジェクトにアクセスできます。

$code_star_rating_events
$demo_star_rating_events

上記の`js_on_load`コードを見てみましょう。スターがクリックされると、`props.value`を介して値を更新するために、各スター画像にクリックイベントリスナーを追加します。これにより、更新された値を示すためにテンプレートも再レンダリングされます。また、`submit`イベントをトリガーする送信ボタンにもクリックイベントリスナーを追加します。アプリでは、このトリガーにリスンして、スターレーティングの`value`を出力する関数を実行します。

`js_on_load`のスコープには、JavaScriptの`File`オブジェクトをGradioサーバーに直接アップロードできる非同期関数`upload`も含まれています。`path`（サーバー側のファイルパス）と`url`（ファイルにアクセスするための公開URL）を持つディクショナリを返します。

```js
const { path, url } = await upload(file);
```

以下は、`gr.HTML`を使用して構築されたカスタムファイルアップロードウィジェットの例です：

$code_html_upload
$demo_html_upload

`props.<prop_name>`を介してコンポーネントの他のすべてのpropを更新し、`trigger('<event_name>')`を介してイベントをトリガーできます。トリガーイベントはイベントデータも送信できます。例えば：

```js
trigger('event_name', { key: value, count: 123 });
```

このイベントデータは、`gr.EventData`を介してPythonのイベントリスナー関数からアクセスできます。

```python
def handle_event(evt: gr.EventData):
    print(evt.key)
    print(evt.count)

star_rating.event(fn=handle_event, inputs=[], outputs=[])
```

`js_on_load`にアタッチされたイベントリスナーは、コンポーネントが最初にレンダリングされたときにのみ1回アタッチされることに注意してください。イベントリスナーが必要なコンポーネントが動的に新しい要素を作成する場合、コンポーネントが読み込まれたときに存在する親要素にイベントリスナーをアタッチし、ターゲットを確認してください。例えば：

```js
element.addEventListener('click', (e) =>
    if (e.target && e.target.matches('.child-element')) {
        props.value = e.target.dataset.value;
    }
);
```

任意の名前でイベントをトリガーできます。イベント名が`js_on_load`文字列内の引用符で囲まれていれば、`component.do_something(fn, ...)`を使用してPythonリスナーをアタッチできます。

## `watch`によるpropの監視

`js_on_load`内で使用可能な`watch`関数は、コンポーネントがPythonのイベントリスナーの出力である場合、特定のpropが変更されるたびにコールバックを実行します。コールバック内で`props`から現在の値を直接読み取ります。

```js
// 単一のpropを監視
watch('value', () => {
    console.log('value is now:', props.value);
});

// 複数のpropを監視
watch(['value', 'color'], () => {
    console.log('value or color changed');
});
```

## `head`によるサードパーティスクリプトの読み込み

`head`パラメータを使用すると、外部のJavaScriptまたはCSSライブラリをコンポーネントに直接読み込むことができます。`head`コンテンツは`js_on_load`が実行される**前に**注入され、ロードされるため、コードはすぐにライブラリを使用できます。

```python
gr.HTML(
    value=[30, 70, 45, 90, 60],
    html_template="<canvas id='chart'></canvas>",
    js_on_load="""
        new Chart(element.querySelector('#chart'), {
            type: 'bar',
            data: {
                labels: props.value.map((_, i) => 'Item ' + (i + 1)),
                datasets: [{ label: 'Values', data: props.value }]
            }
        });
    """,
    head='<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>',
)
```

## サーバー関数

`server_functions`パラメータを使用して、`js_on_load`コードから直接Python関数を呼び出すことができます。Python関数のリストを`server_functions`に渡すと、それらは`js_on_load`内の`server`オブジェクトの非同期メソッドとして利用可能になります。

$code_html_server_functions
$demo_html_server_functions

## コンポーネントクラス

同じHTMLコンポーネントを複数の場所で再利用する場合は、`gr.HTML`をサブクラス化してカスタムコンポーネントクラスを作成し、テンプレートと他の引数のデフォルト値を設定できます。以下は、再利用可能なStarRatingコンポーネントを作成する例です。

$code_star_rating_component
$demo_star_rating_component

注: Gradioはすべてのコンポーネントが`render`などの特定の引数を受け取ることを要求します。これらの引数を処理する必要はありませんが、コンポーネントコンストラクタでそれらを受け取り、親`gr.HTML`クラスに渡す必要があります。そうしないと、コンポーネントが正しく動作しない可能性があります。最も簡単な方法は、`__init__`メソッドに`**kwargs`を追加し、`super().__init__()`に渡すことです。上記のコード例と同じです。

再利用可能な例として、いくつかのカスタムHTMLコンポーネントを[このディレクトリ](https://github.com/gradio-app/gradio/tree/main/gradio/components/custom_html_components)に作成しました。

## HTML内へのコンポーネントの埋め込み

`gr.HTML`コンポーネントは、`@children`プレースホルダーを使用して他のGradioコンポーネントのコンテナとしても使用できます。これにより、HTML/CSSでカスタムレイアウトを作成できます。

`@children`は`html_template`の最上位レベルになければなりません。子はテンプレート内にネストできないため、スタイルを当てるか子のコンテナと対話する必要がある場合は、CSSとJavaScriptで親要素を直接ターゲットにしてください。

以下は基本的な例です：

$code_html_children
$demo_html_children

この例では、`@children`プレースホルダーは、子コンポーネント（NameとEmailのTextbox）がレンダリングされる場所を示します。`css_template`で、子をラップするコンテナdivにスタイルを当てるために親要素をターゲットにしている方法に注目してください。

### API / MCPサポート

カスタムHTMLコンポーネントをGradioの内蔵のAPIとMCP（Model Context Protocol）サポートと連動させるには、そのデータのシリアライズ方法を定義する必要があります。これを行うには2つの方法があります：

**オプション1: `api_info()`メソッドを定義する**

コンポーネントのデータフォーマットを説明するJSONスキーマディクショナリを返す`api_info()`メソッドを追加します。これが、上記のStarRatingクラスで行っていることです。

**オプション2: Pydanticデータモデルを定義する**

より複雑なデータ構造の場合、`GradioModel`または`GradioRootModel`を継承するPydanticモデルを定義できます：

```python
from gradio.data_classes import GradioModel, GradioRootModel

class MyComponentData(GradioModel):
    items: List[str]
    count: int

class MyComponent(gr.HTML):
    data_model = MyComponentData
```

データが名前付きフィールドを持つディクショナリの場合は`GradioModel`を、ディクショナリでラップする必要のない単純なタイプ（文字列、リストなど）の場合は`GradioRootModel`を使用します。`data_model`を定義することで、コンポーネントは自動的にAPIメソッドを実装します。

## `push_to_hub`によるコンポーネントの共有

カスタムHTMLコンポーネントを構築したら、[HTMLコンポーネントギャラリー](https://www.gradio.app/custom-components/html-gallery)にプッシュしてコミュニティと共有できます。ギャラリーでは、誰でもコミュニティから貢献されたコンポーネントのPythonコードを閲覧、対話、コピーできます。

任意の`gr.HTML`インスタンスまたはサブクラスで`push_to_hub`を呼び出します：

```python
star_rating = StarRating()
star_rating.push_to_hub(
    name="Star Rating",
    description="Interactive 5-star rating with click-to-rate",
    author="your-hf-username",
    tags=["input", "rating"],
    repo_url="https://github.com/your-username/your-repo",
)
```

これにより、ギャラリーのHuggingFaceデータセットリポジトリにプルリクエストが開きます。承認されると、コンポーネントがギャラリーに表示され、他の人が発見して使用できるようになります。

ヒント: `push_to_hub`メソッドには、特に注意を払うに値する`head`パラメータがあります。`launch`の`head`パラメータ（例えば、`head='<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>'`）を介して外部ライブラリを使用するコンポーネントの場合、ギャラリーがコンポーネントをレンダリングする際にそれらのスクリプトを読み込めるように、同じ`head`文字列を`push_to_hub`に渡してください。

### 認証

コンポーネントをプッシュするには、HuggingFaceの**書き込みトークン**が必要です。直接渡すか：

```python
star_rating.push_to_hub(..., token="hf_xxxxx")
```

または、HuggingFace CLIで事前にログインし、キャッシュされたトークンが自動的に使用されます：

```bash
huggingface-cli login
```

## セキュリティに関する考慮事項

`gr.HTML`を使用してカスタムコンポーネントを作成する場合、Gradioアプリに生のHTMLとJavaScriptを注入することに注意してください。`html_template`と`js_on_load`に信頼できないユーザー入力を使用する場合は注意してください。これにより、クロスサイトスクリプティング（XSS）の脆弱性に繋がる可能性があります。

また、`gr.HTML`コンポーネントを入力とするPythonのイベントリスナーには、フロントエンドが`value`用に設定できることを期待する値だけでなく、任意の値が渡される可能性があることを前提としてください。公開アプリケーションでは、ユーザー入力を適切にサニタイズして検証してください。

## 次のステップ

- [HTMLコンポーネントギャラリー](https://www.gradio.app/custom-components/html-gallery)を閲覧して、コミュニティが何を作ったかを確認し、コンポーネントを自分のアプリにコピーしてください。
- [このディレクトリ](https://github.com/gradio-app/gradio/tree/main/gradio/components/custom_html_components)でさらに例を確認してください。
- `push_to_hub`を使用して、あなた自身のコンポーネントを共有して、他の人の助けになりましょう！
