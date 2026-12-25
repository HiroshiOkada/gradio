# Gradio 6 移行ガイド

Gradio 6、Gradioライブラリの最新メジャーバージョンをリリースできることを嬉しく思います。Gradio 6は、以前のバージョンのGradioと比較して、大幅にパフォーマンスが向上し、軽量で、カスタマイズが容易になりました。GradioチームはGradio 6の将来のバージョンのみをメンテナンスする計画であるため、すべての開発者にGradio 6.xへの移行をお勧めします。

Gradio 6には、Python APIを標準化するために導入されたいくつかの破壊的変更が含まれています。この移行ガイドでは、破壊的変更と移行に必要な特定の変更リストを提供します。変更が必要かどうかを知る最も簡単な方法は、Gradioアプリを5.50にアップグレードすることです（`pip install --upgrade gradio==5.50`）。Gradio 5.50は、Gradio 6で削除されたすべてのパラメータの非推奨警告を出力するため、GradioアプリがGradio 6と互換性があるかどうかを知ることができます。

ここでは、Gradio 6で導入された破壊的変更を順を追って説明します。コードスニペットが提供されており、Gradio 6にコードを簡単に移行できます。LLMを使用してコードの移行を支援している場合は、このドキュメントをMarkdownとしてコピーペーストすることもできます。

## アプリケーションレベルの変更

### アプリケーションレベルのパラメータが`Blocks`から`launch()`に移動

`gr.Blocks`クラスコンストラクタには、Gradioアプリ全体に適用されるいくつかのパラメータが含まれていました。具体的には：

* `theme`: Gradioアプリのテーマ
* `css`: 文字列としてのカスタムCSSコード
* `css_paths`: カスタムCSSファイルへのパス
* `js`: カスタムJavaScriptコード
* `head`: ページのヘッドに挿入するカスタムHTMLコード
* `head_paths`: ヘッドに挿入するカスタムHTMLファイルへのパス

`gr.Blocks`はネスト可能であり、Gradioアプリに一意である必要がないため、これらのパラメータは`Blocks.launch()`に移動されました。これはGradioアプリ全体で1回のみ呼び出すことができます。

**以前（Gradio 5.x）:**

```python
import gradio as gr

with gr.Blocks(
    theme=gr.themes.Soft(),
    css=".my-class { color: red; }",
) as demo:
    gr.Textbox(label="入力")

demo.launch()
```

**以降（Gradio 6.x）:**

```python
import gradio as gr

with gr.Blocks() as demo:
    gr.Textbox(label="入力")

demo.launch(
    theme=gr.themes.Soft(),
    css=".my-class { color: red; }",
)
```

この変更により、これらのパラメータが個々の`Blocks`インスタンスではなく、アプリ全体に適用されることが明確になります。

### `show_api`パラメータが`footer_links`に置き換えられました

`launch()`の`show_api`パラメータは、Gradioアプリのフッターに表示されるリンクを制御できるより柔軟な`footer_links`パラメータに置き換えられました。

**Gradio 5.x:**
- `show_api=True`（デフォルト）は、フッターにAPIドキュメントリンクを表示
- `show_api=False`は、APIドキュメントリンクを非表示

**Gradio 6.x:**
- `footer_links`は文字列のリストを受け取ります：`["api", "gradio", "settings"]`
- どのフッターリンクを表示するかを正確に制御できるようになりました：
  - `"api"`: APIドキュメントリンクを表示
  - `"gradio"`: 「Built with Gradio」リンクを表示
  - `"settings"`: 設定リンクを表示

**以前（Gradio 5.x）:**

```python
import gradio as gr

with gr.Blocks() as demo:
    gr.Textbox(label="入力")

demo.launch(show_api=False)
```

**以降（Gradio 6.x）:**

```python
import gradio as gr

with gr.Blocks() as demo:
    gr.Textbox(label="入力")

demo.launch(footer_links=["gradio", "settings"])
```

以前の動作を再現するには：
- `show_api=True` → `footer_links=["api", "gradio", "settings"]`（または、これがデフォルトのため、パラメータを省略）
- `show_api=False` → `footer_links=["gradio", "settings"]`

### イベントリスナーパラメータ：`show_api`が削除され、`api_name=False`がサポートされなくなりました

イベントリスナー（`.click()`、`.change()`など）で、`show_api`パラメータが削除され、`api_name`は artık `False`を有効な値として受け付けなくなりました。これらは、よりきめ細かい制御を提供する新しい`api_visibility`パラメータに置き換えられました。

**Gradio 5.x:**
- `show_api=True`（デフォルト）は、エンドポイントをAPIドキュメントに表示
- `show_api=False`は、エンドポイントをAPIドキュメントから非表示にしましたが、ダウンストリームアプリがstill使用可能
- `api_name=False`は、APIエンドポイントを完全に無効にしました（ダウンストリームアプリは使用できません）

**Gradio 6.x:**
- `api_visibility`は、次の3つの文字列値のいずれかを受け取ります：
  - `"public"`: エンドポイントはAPIドキュメントに表示され、すべてがアクセス可能（古い`show_api=True`に相当）
  - `"undocumented"`: エンドポイントはAPIドキュメントから非表示ですが、ダウンストリームアプリがstillアクセス可能（古い`show_api=False`に相当）
  - `"private"`: エンドポイントはAPIドキュメントから非表示であり、Gradioクライアントライブラリによって呼び出し可能ではありません（古い`api_name=False`に相当）。注：エンドポイントへの直接HTTPリクエストはstill可能です。

**以前（Gradio 5.x）:**

```python
import gradio as gr

with gr.Blocks() as demo:
    btn = gr.Button("クリックして")
    output = gr.Textbox()
    
    btn.click(fn=lambda: "こんにちは", outputs=output, show_api=False)
    
demo.launch()
```

または、APIを完全に無効にするには：

```python
btn.click(fn=lambda: "こんにちは", outputs=output, api_name=False)
```

**以降（Gradio 6.x）:**

```python
import gradio as gr

with gr.Blocks() as demo:
    btn = gr.Button("クリックして")
    output = gr.Textbox()
    
    btn.click(fn=lambda: "こんにちは", outputs=output, api_visibility="undocumented")
    
demo.launch()
```

または、APIを完全に無効にするには：

```python
btn.click(fn=lambda: "こんにちは", outputs=output, api_visibility="private")
```

以前の動作を再現するには：
- `show_api=True` → `api_visibility="public"`（または、これがデフォルトのため、パラメータを省略）
- `show_api=False` → `api_visibility="undocumented"`
- `api_name=False` → `api_visibility="private"`

### `like_user_message`が`.like()`イベントからコンストラクタに移動

`like_user_message`パラメータは、`.like()`イベントリスナーからChatbotコンストラクタに移動しました。

**以前（Gradio 5.x）:**
```python
chatbot = gr.Chatbot()
chatbot.like(print_like_dislike, None, None, like_user_message=True)
```

**以降（Gradio 6.x）:**
```python
chatbot = gr.Chatbot(like_user_message=True)
chatbot.like(print_like_dislike, None, None)
```

### `Interface`および`ChatInterface`のデフォルトAPI名が関数名を使用するように変更

`gr.Interface`および`gr.ChatInterface`のデフォルトAPIエンドポイント名が、`gr.Blocks`イベントの動作と一致し、MCP（Model Context Protocol）ツールのサポートを改善するために変更されました。

**Gradio 5.x:**
- `gr.Interface`には、デフォルトのAPI名が`/predict`
- `gr.ChatInterface`には、デフォルトのAPI名が`/chat`

**Gradio 6.x:**
- `gr.Interface`および`gr.ChatInterface`の両方が、デフォルトのAPIエンドポイント名として渡された関数名を使用
- これにより、APIがより説明的になり、`gr.Blocks`の動作と一致

例えば、Gradioアプリが以下の 경우：

```python
import gradio as gr

def generate_text(prompt):
    return f"生成済み: {prompt}"

demo = gr.Interface(fn=generate_text, inputs="text", outputs="text")
demo.launch()
```

以前、Gradioが生成するAPIエンドポイントは`/predict`でした。今、APIエンドポイントは`/generate_text`になります。

**古いエンドポイント名を維持するには：**

後方互換性（例えば、外部サービスがこれらのエンドポイントを呼び出している場合）のために古いエンドポイント名を保持する必要がある場合は、`api_name`パラメータを明示的に設定できます：

```python
demo = gr.Interface(fn=generate_text, inputs="text", outputs="text", api_name="predict")
```

同様に`ChatInterface`の場合：

```python
demo = gr.ChatInterface(fn=chat_function, api_name="chat")
```

### `gr.Chatbot`および`gr.ChatInterface`のタプル形式が削除されました

チャットボットメッセージのタプル形式は、Gradio 6.0で削除されました。今、"role"と"content"キーを含む辞書を持つメッセージ形式を使用する必要があります。

**Gradio 5.x:**
- `type="tuples"`またはデフォルトのタプル形式を使用できました：`[["ユーザーメッセージ", "アシスタントメッセージ"], ...]`
- タプル形式は、各内部リストが2つの要素を持つリストのリストでした：`[ユーザーメッセージ, アシスタントメッセージ]`

**Gradio 6.x:**
- メッセージ形式のみがサポート：`type="messages"`
- メッセージは、"role"と"content"キーを含む辞書である必要があります：`[{"role": "user", "content": "こんにちは"}, {"role": "assistant", "content": "やあ！"}]`

**以前（Gradio 5.x）:**

```python
import gradio as gr

# タプル形式を使用
chatbot = gr.Chatbot(value=[["こんにちは", "やあ！"]])
```

または、`type="tuples"`で：

```python
chatbot = gr.Chatbot(value=[["こんにちは", "やあ！"]], type="tuples")
```

**以降（Gradio 6.x）:**

```python
import gradio as gr

# メッセージ形式を使用する必要あり
chatbot = gr.Chatbot(
    value=[
        {"role": "user", "content": "こんにちは"},
        {"role": "assistant", "content": "やあ！"}
    ],
    type="messages"
)
```

同様に`gr.ChatInterface`の場合、チャット履歴を手動で設定している場合：

```python
# 以前（Gradio 5.x）
demo = gr.ChatInterface(
    fn=chat_function,
    examples=[["こんにちは", "やあ！"]]
)

# 以降（Gradio 6.x）
demo = gr.ChatInterface(
    fn=chat_function,
    examples=[{"role": "user", "content": "こんにちは"}, {"role": "assistant", "content": "やあ！"}]
)
```

**注：** `gr.ChatInterface`をメッセージを返す関数で使用する場合、関数は新しい形式でメッセージを返す必要があります。タプル形式はもはやサポートされていません。

### `gr.ChatInterface`の`history`形式が構造化コンテンツを使用するように変更

`gr.ChatInterface`の`history`形式は、OpenAIスタイルの構造化コンテンツ形式で一貫して使用するようになりました。コンテンツは、シンプルなテキストメッセージでも、常にコンテンツブロックのリストです。

**Gradio 5.x:**
- コンテンツはシンプルな文字列でした：`{"role": "user", "content": "こんにちは"}`
- シンプルなテキストメッセージは、文字列を直接使用

**Gradio 6.x:**
- コンテンツは常にコンテンツブロックのリストです：`{"role": "user", "content": [{"type": "text", "text": "こんにちは"}]}`
- この形式はOpenAIのメッセージ形式と一致し、マルチモーダルコンテンツ（テキスト、画像など）をサポート

**以前（Gradio 5.x）:**

```python
history = [
    {"role": "user", "content": "フランスの首都はどこですか？"},
    {"role": "assistant", "content": "パリ"}
]
```

**以降（Gradio 6.x）:**

```python
history = [
    {"role": "user", "content": [{"type": "text", "text": "フランスの首都はどこですか？"}]},
    {"role": "assistant", "content": [{"type": "text", "text": "パリ"}]}
]
```

**ファイルの場合：**

チャットでファイルがアップロードされると、それらは`"type": "file"`を持つコンテンツブロックとして表されます。すべてのコンテンツブロック（ファイルとテキスト）は、同じメッセージのコンテンツ配列にグループ化されます：

```python
history = [
    {
        "role": "user",
        "content": [
            {"type": "file", "file": {"path": "cat1.png"}},
            {"type": "file", "file": {"path": "cat2.png"}},
            {"type": "text", "text": "これらの2つの画像の違いは何ですか？"}
        ]
    }
]
```

この構造化形式により、チャットメッセージにマルチモーダルコンテンツ（テキスト、画像、ファイルなど）を含めることができ、OpenAIのAPI形式と一致します。1つのメッセージでアップロードされたすべてのファイルは、テキストコンテンツと一緒に`content`配列にグループ化されます。

### `cache_examples`パラメータが更新され、`cache_mode`が導入されました

`Interface`、`ChatInterface`、および`Examples`で使用される`cache_examples`パラメータは、文字列値`"lazy"`を受け付けなくなりました。今、厳密にブール値（`True`または`False`）を受け付けます。キャッシング戦略を制御するために、新しい`cache_mode`パラメータが導入されました。

**Gradio 5.x:**
- `cache_examples`は、`True`、`False`、または`"lazy"`を受け付けました。

**Gradio 6.x:**
- `cache_examples`は、`True`または`False`のみを受け付けます。
- `cache_mode`は、`"eager"`（デフォルト）または`"lazy"`を受け付けます。

**以前（Gradio 5.x）:**

```python
import gradio as gr

demo = gr.Interface(
    fn=predict, 
    inputs="text", 
    outputs="text", 
    examples=["こんにちは", "世界"],
    cache_examples="lazy"
)
```

**以降（Gradio 6.x）:**

今、`cache_examples=True`を設定し、モードを別に指定する必要があります：

```python
import gradio as gr

demo = gr.Interface(
    fn=predict, 
    inputs="text", 
    outputs="text", 
    examples=["こんにちは", "世界"],
    cache_examples=True,
    cache_mode="lazy"
)
```

以前、`cache_examples=True`（eagerキャッシングを暗示）を使用した場合は、変更の必要はありません。`cache_mode`はデフォルトで`"eager"`です。

## コンポーネントレベルの変更

### `gr.Video`は、ビデオおよび字幕のタプル値を受け付けなくなりました

字幕付きビデオを返すタプル形式は非推奨になりました。タプル`(video_path, subtitle_path)`を返す代わりに、`subtitles`パラメータを使用して`gr.Video`コンポーネントを直接使用する必要があります。

**Gradio 5.x:**
- 関数から`(video_path, subtitle_path)`のタプルを返すことができました
- タプル形式は、`(str | Path, str | Path | None)`

**Gradio 6.x:**
- `subtitles`パラメータを持つ`gr.Video`コンポーネントインスタンスを返す
- これにより、他のコンポーネントとの一貫性と柔軟性が向上

**以前（Gradio 5.x）:**

```python
import gradio as gr

def generate_video_with_subtitles(input):
    video_path = "output.mp4"
    subtitle_path = "subtitles.srt"
    return (video_path, subtitle_path)

demo = gr.Interface(
    fn=generate_video_with_subtitles,
    inputs="text",
    outputs=gr.Video()
)
demo.launch()
```

**以降（Gradio 6.x）:**

```python
import gradio as gr

def generate_video_with_subtitles(input):
    video_path = "output.mp4"
    subtitle_path = "subtitles.srt"
    return gr.Video(value=video_path, subtitles=subtitle_path)

demo = gr.Interface(
    fn=generate_video_with_subtitles,
    inputs="text",
    outputs=gr.Video()
)
demo.launch()
```

### `gr.HTML`の`padding`パラメータのデフォルトが`False`に変更

`gr.HTML`の`padding`パラメータのデフォルト値が、`gr.Markdown`との一貫性のため、`True`から`False`に変更されました。

**Gradio 5.x:**
- `padding=True`が`gr.HTML`のデフォルト
- HTMLコンポーネントにはデフォルトでパディング

**Gradio 6.x:**
- `padding=False`が`gr.HTML`のデフォルト
- これにより、`gr.Markdown`のデフォルト動作と一致

**以前の動作を維持するには：**

Gradio 5.xにあったパディングを保持したい場合は、`padding=True`を明示的に設定します：

```python
html = gr.HTML("<div>コンテンツ</div>", padding=True)
```

### `gr.Dataframe`の`row_count`および`col_count`パラメータが再構築されました

`gr.Dataframe`の`row_count`および`col_count`パラメータは、より多くの柔軟性と明確さを提供するために再構築されました。固定/動的動作を指定するためのタプル形式は、初期カウントと制限を指定する別々のパラメータに置き換えられました。

**Gradio 5.x:**
- `row_count: int | tuple[int, str]` - intまたは`(5, "fixed")`または`(5, "dynamic")`のようなタプル
- `col_count: int | tuple[int, str] | None` - intまたは`(3, "fixed")`または`(3, "dynamic")`のようなタプル

**Gradio 6.x:**
- `row_count: int | None` - 表示する初期行数
- `row_limits: tuple[int | None, int | None] | None` - （min_rows, max_rows）制約を指定するタプル
- `column_count: int | None` - 表示する初期列数
- `column_limits: tuple[int | None, int | None] | None` - （min_columns, max_columns）制約を指定するタプル

**以前（Gradio 5.x）:**

```python
import gradio as gr

# 固定行数（ユーザーは行を追加/削除できません）
df = gr.Dataframe(row_count=(5, "fixed"), col_count=(3, "dynamic"))
```

または動的行：

```python
# 動的行（ユーザーは行を追加/削除できます）
df = gr.Dataframe(row_count=(5, "dynamic"), col_count=(3, "fixed"))
```

または整数のみ：

```python
df = gr.Dataframe(row_count=5, col_count=3)
```

**以降（Gradio 6.x）:**

```python
import gradio as gr

# 固定行数（ユーザーは行を追加/削除できません）
df = gr.Dataframe(row_count=5, row_limits=(5, 5), column_count=3, column_limits=None)
```

または動的行（ユーザーは行を追加/削除できます）：

```python
# 制限なしの動的行
df = gr.Dataframe(row_count=5, row_limits=None, column_count=3, column_limits=None)
```

または最小/最大制約：

```python
# 行が3〜10、列が2〜5
df = gr.Dataframe(row_count=5, row_limits=(3, 10), column_count=3, column_limits=(2, 5))
```

**移行例：**

- `row_count=(5, "fixed")` → `row_count=5, row_limits=(5, 5)`
- `row_count=(5, "dynamic")` → `row_count=5, row_limits=None`
- `row_count=5` → `row_count=5, row_limits=None`（同じ動作）
- `col_count=(3, "fixed")` → `column_count=3, column_limits=(3, 3)`
- `col_count=(3, "dynamic")` → `column_count=3, column_limits=None`
- `col_count=3` → `column_count=3, column_limits=None`（同じ動作）

### `allow_tags=True`が`gr.Chatbot`のデフォルトになりました

LLMからのHTML、マークダウンタグ、カスタムタグ（`<thinking>`タグなど）の返却の増加により、Gradio 6で`gr.Chatbot`の`allow_tags`のデフォルト値が`False`から`True`に変更されました。

**Gradio 5.x:**
- `allow_tags=False`がデフォルト
- すべてのHTMLおよびカスタムタグは、チャットボットメッセージからサニタイズ/削除（明示的に許可されていない限り）

**Gradio 6.x:**
- `allow_tags=True`がデフォルト
- すべてのカスタムタグ（標準以外のHTMLタグ）は、チャットボットメッセージに保持
- セキュリティのため、標準HTMLタグは`santize_html=False`でない限りstillサニタイズ

**以前（Gradio 5.x）:**

```python
import gradio as gr

chatbot = gr.Chatbot()
```

これにより、`<thinking>`のようなカスタムタグを含む、メッセージからすべてのタグが削除されます。

**以降（Gradio 6.x）:**

```python
import gradio as gr

chatbot = gr.Chatbot()
```

これにより、メッセージに`<thinking>`のようなカスタムタグが保持されるようになります。

**以前の動作を維持するには：**

チャットボットメッセージからすべてのタグを削除し続ける場合（以前のデフォルトの動作）、`allow_tags=False`を明示的に設定します：

```python
import gradio as gr

chatbot = gr.Chatbot(allow_tags=False)
```

**注：** 特定のタグのリストを許可することもできます：

```python
chatbot = gr.Chatbot(allow_tags=["thinking", "tool_call"])
```

これにより、`<thinking>`と`<tool_call>`タグのみが保持され、他のすべてのカスタムタグが削除されます。

### その他の削除されたコンポーネントパラメータ

Gradio 6.0で、いくつかのコンポーネントパラメータが削除されました。これらのパラメータは以前に非推奨とされており、完全に削除されました。

#### `gr.Chatbot`の削除されたパラメータ

**`bubble_full_width`** - このパラメータは、効果を持たなくなったため削除されました。

**`resizeable`** - このタイポを含むパラメータが削除されました。代わりに`resizable`を使用します。

**以前（Gradio 5.x）:**
```python
chatbot = gr.Chatbot(resizeable=True)
```

**以降（Gradio 6.x）:**
```python
chatbot = gr.Chatbot(resizable=True)
```

**`show_copy_button`、`show_copy_all_button`、`show_share_button`** - これらのパラメータが削除されました。代わりに`buttons`パラメータを使用します。

**以前（Gradio 5.x）:**
```python
chatbot = gr.Chatbot(show_copy_button=True, show_copy_all_button=True, show_share_button=True)
```

**以降（Gradio 6.x）:**
```python
chatbot = gr.Chatbot(buttons=["copy", "copy_all", "share"])
```

#### `gr.Audio` / `WaveformOptions`の削除されたパラメータ

**`show_controls`** - `WaveformOptions`のこのパラメータが削除されました。代わりに`show_recording_waveform`を使用します。

**以前（Gradio 5.x）:**
```python
audio = gr.Audio(
    waveform_options=gr.WaveformOptions(show_controls=False)
)
```

**以降（Gradio 6.x）:**
```python
audio = gr.Audio(
    waveform_options=gr.WaveformOptions(show_recording_waveform=False)
)
```

**`min_length`および`max_length`** - これらのパラメータが削除されました。イベントリスナーのバリデータを使用します。

**以前（Gradio 5.x）:**
```python
audio = gr.Audio(min_length=1, max_length=10)
```

**以降（Gradio 6.x）:**
```python
audio = gr.Audio()

audio.upload(
    fn=process_audio,
    validator=lambda audio: gr.validators.is_audio_correct_length(audio, min_length=1, max_length=10),
    inputs=audio
)
```

**`show_download_button`、`show_share_button`** - これらのパラメータが削除されました。代わりに`buttons`パラメータを使用します。

**以前（Gradio 5.x）:**
```python
audio = gr.Audio(show_download_button=True, show_share_button=True)
```

**以降（Gradio 6.x）:**
```python
audio = gr.Audio(buttons=["download", "share"])
```

**注：** `show_share_button`のデフォルトが`None`（Spacesでボタンを表示）だったコンポーネントの場合、`buttons=["share"]`を使用して常に表示するか、リストから省略して非表示にできます。

#### `gr.Image`の削除されたパラメータ

**`mirror_webcam`** - このパラメータが削除されました。代わりに`webcam_options`と`gr.WebcamOptions`を使用します。

**以前（Gradio 5.x）:**
```python
image = gr.Image(mirror_webcam=True)
```

**以降（Gradio 6.x）:**
```python
image = gr.Image(webcam_options=gr.WebcamOptions(mirror=True))
```

**`webcam_constraints`** - このパラメータが削除されました。代わりに`webcam_options`と`gr.WebcamOptions`を使用します。

**以前（Gradio 5.x）:**
```python
image = gr.Image(webcam_constraints={"facingMode": "user"})
```

**以降（Gradio 6.x）:**
```python
image = gr.Image(webcam_options=gr.WebcamOptions(constraints={"facingMode": "user"}))
```

**`show_download_button`、`show_share_button`、`show_fullscreen_button`** - これらのパラメータが削除されました。代わりに`buttons`パラメータを使用します。

**以前（Gradio 5.x）:**
```python
image = gr.Image(show_download_button=True, show_share_button=True, show_fullscreen_button=True)
```

**以降（Gradio 6.x）:**
```python
image = gr.Image(buttons=["download", "share", "fullscreen"])
```

#### `gr.Video`の削除されたパラメータ

**`mirror_webcam`** - このパラメータが削除されました。代わりに`webcam_options`と`gr.WebcamOptions`を使用します。

**以前（Gradio 5.x）:**
```python
video = gr.Video(mirror_webcam=True)
```

**以降（Gradio 6.x）:**
```python
video = gr.Video(webcam_options=gr.WebcamOptions(mirror=True))
```

**`webcam_constraints`** - このパラメータが削除されました。代わりに`webcam_options`と`gr.WebcamOptions`を使用します。

**以前（Gradio 5.x）:**
```python
video = gr.Video(webcam_constraints={"facingMode": "user"})
```

**以降（Gradio 6.x）:**
```python
video = gr.Video(webcam_options=gr.WebcamOptions(constraints={"facingMode": "user"}))
```

**`min_length`および`max_length`** - これらのパラメータが削除されました。イベントリスナーのバリデータを使用します。

**以前（Gradio 5.x）:**
```python
video = gr.Video(min_length=1, max_length=10)
```

**以降（Gradio 6.x）:**
```python
video = gr.Video()

video.upload(
    fn=process_video,
    validator=lambda video: gr.validators.is_video_correct_length(video, min_length=1, max_length=10),
    inputs=video
)
```

**`show_download_button`、`show_share_button`** - これらのパラメータが削除されました。代わりに`buttons`パラメータを使用します。

**以前（Gradio 5.x）:**
```python
video = gr.Video(show_download_button=True, show_share_button=True)
```

**以降（Gradio 6.x）:**
```python
video = gr.Video(buttons=["download", "share"])
```

#### `gr.ImageEditor`の削除されたパラメータ

**`crop_size`** - このパラメータが削除されました。代わりに`canvas_size`を使用します。

**以前（Gradio 5.x）:**
```python
editor = gr.ImageEditor(crop_size=(512, 512))
```

**以降（Gradio 6.x）:**
```python
editor = gr.ImageEditor(canvas_size=(512, 512))
```

#### 削除されたコンポーネント

**`gr.LogoutButton`** - このコンポーネントが削除されました。ログインとログアウトの両方のプロセスを処理する`gr.LoginButton`を使用します。

**以前（Gradio 5.x）:**
```python
logout_btn = gr.LogoutButton()
```

**以降（Gradio 6.x）:**
```python
login_btn = gr.LoginButton()
```

#### ネイティブプロットコンポーネントの削除されたパラメータ

次のパラメータが`gr.LinePlot`、`gr.BarPlot`、および`gr.ScatterPlot`から削除されました：

- `overlay_point` - このパラメータが削除されました。
- `width` - このパラメータが削除されました。代わりにCSSスタイルまたはコンテナの幅を使用します。
- `stroke_dash` - このパラメータが削除されました。
- `interactive` - このパラメータが削除されました。
- `show_actions_button` - このパラメータが削除されました。
- `color_legend_title` - このパラメータが削除されました。代わりに`color_title`を使用します。
- `show_fullscreen_button`、`show_export_button` - これらのパラメータが削除されました。代わりに`buttons`パラメータを使用します。

**以前（Gradio 5.x）:**
```python
plot = gr.LinePlot(
    value=data,
    x="date",
    y="downloads",
    overlay_point=True,
    width=900,
    show_fullscreen_button=True,
    show_export_button=True
)
```

**以降（Gradio 6.x）:**
```python
plot = gr.LinePlot(
    value=data,
    x="date",
    y="downloads",
    buttons=["fullscreen", "export"]
)
```

**注：** `color_legend_title`の場合、`color_title`を使用します：

**以前（Gradio 5.x）:**
```python
plot = gr.ScatterPlot(color_legend_title="カテゴリ")
```

**以降（Gradio 6.x）:**
```python
plot = gr.ScatterPlot(color_title="カテゴリ")
```

#### `gr.Textbox`の削除されたパラメータ

**`show_copy_button`** - このパラメータが削除されました。代わりに`buttons`パラメータを使用します。

**以前（Gradio 5.x）:**
```python
text = gr.Textbox(show_copy_button=True)
```

**以降（Gradio 6.x）:**
```python
text = gr.Textbox(buttons=["copy"])
```

#### `gr.Markdown`の削除されたパラメータ

**`show_copy_button`** - このパラメータが削除されました。代わりに`buttons`パラメータを使用します。

**以前（Gradio 5.x）:**
```python
markdown = gr.Markdown(show_copy_button=True)
```

**以降（Gradio 6.x）:**
```python
markdown = gr.Markdown(buttons=["copy"])
```

#### `gr.Dataframe`の削除されたパラメータ

**`show_copy_button`、`show_fullscreen_button`** - これらのパラメータが削除されました。代わりに`buttons`パラメータを使用します。

**以前（Gradio 5.x）:**
```python
df = gr.Dataframe(show_copy_button=True, show_fullscreen_button=True)
```

**以降（Gradio 6.x）:**
```python
df = gr.Dataframe(buttons=["copy", "fullscreen"])
```

#### `gr.Slider`の削除されたパラメータ

**`show_reset_button`** - このパラメータが削除されました。代わりに`buttons`パラメータを使用します。

**以前（Gradio 5.x）:**
```python
slider = gr.Slider(show_reset_button=True)
```

**以降（Gradio 6.x）:**
```python
slider = gr.Slider(buttons=["reset"])
```

## CLIの変更

### `gradio sketch`コマンドが削除されました

`gradio sketch`コマンドラインツールは、Gradio 6で非推奨となり完全に削除されました。このツールは、ビジュアルインターフェースを使用してGradioアプリを作成するために使用されていました。

**Gradio 5.x:**
- `gradio sketch`を実行して、Gradioアプリを構築するためのインタラクティブなGUIを起動できました
- ツールはPythonコードをビジュアル生成

**Gradio 6.x:**
- `gradio sketch`コマンドが削除されました
- `gradio sketch`を実行すると、`DeprecationWarning`が出力されます

## Pythonクライアントの変更

### `Client`の`hf_token`パラメータが`token`に改名されました

`Client`クラスの`hf_token`パラメータが、一貫性と単純さのため`token`に改名されました。

**以前（Gradio 5.x）:**

```python
from gradio_client import Client

client = Client("abidlabs/my-private-space", hf_token="hf_...")
```

**以降（Gradio 6.x）:**

```python
from gradio_client import Client

client = Client("abidlabs/my-private-space", token="hf_...")
```

### `deploy_discord`メソッドが非推奨になりました

`Client`クラスの`deploy_discord`メソッドが非推奨となり、Gradio 6.0で削除されます。このメソッドは、GradioアプリをDiscordボットとしてデプロイするために使用されていました。

**以前（Gradio 5.x）:**

```python
from gradio_client import Client

client = Client("username/space-name")
client.deploy_discord(discord_bot_token="...")
```

**以降（Gradio 6.x）:**

`deploy_discord`メソッドはもう利用できません。代わりに、[GradioでDiscordボットを作成するドキュメント](https://www.gradio.app/guides/creating-a-discord-bot-from-a-gradio-app)を参照してください。

### `AppError`が`ValueError`ではなく`Exception`をサブクラス化するようになりました

Pythonクライアントの`AppError`例外クラスは、`ValueError`ではなく`Exception`を直接サブクラス化するようになりました。`AppError`インスタンスを処理するために`ValueError`を具体的にキャッチするコードがある場合、これは破壊的変更です。

**以前（Gradio 5.x）:**

```python
from gradio_client import Client
from gradio_client.exceptions import AppError

try:
    client = Client("username/space-name")
    result = client.predict("/predict", inputs)
except ValueError as e:
    # これはGradio 5.xでAppErrorをキャッチ
    print(f"エラー: {e}")
```

**以降（Gradio 6.x）:**

```python
from gradio_client import Client
from gradio_client.exceptions import AppError

try:
    client = Client("username/space-name")
    result = client.predict("/predict", inputs)
except AppError as e:
    # AppErrorを明示的にキャッチ
    print(f"アプリエラー: {e}")
except ValueError as e:
    # これはAppErrorをキャッチしなくなります
    print(f"Valueエラー: {e}")
```
