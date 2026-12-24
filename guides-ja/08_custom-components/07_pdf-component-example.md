# ケーススタディ：PDFを表示するためのコンポーネント

PDFファイルを表示するためのカスタムGradioコンポーネントを構築する例を見ていきましょう。
このコンポーネントは、通常PDF入力で動作する[ドキュメント質問回答](https://huggingface.co/models?pipeline_tag=document-question-answering&sort=trending)モデルを紹介するのに役立ちます。
以下は完成したコンポーネントのプレビューです：

![デモ](https://gradio-builds.s3.amazonaws.com/assets/PDFDisplay.png)

## ステップ0：前提条件

Gradio 5.0以降とNode 20+がインストールされていることを確認してください。
公開当時、最新リリースは4.1.1です。
また、開始前にカスタムコンポーネントの[5分ツアー](./custom-components-in-five-minutes)と[主要コンセプト](./key-component-concepts)ガイドをお読みください。

## ステップ1：カスタムコンポーネントの作成

任意のディレクトリに移動し、次のコマンドを実行します：

```bash
gradio cc create PDF
```

ヒント：コンポーネントの名前を変更してください。
一部のスクリーンショットはコンポーネントが`PDF`であると想定していますが、コンセプトは同じです！

これにより、現在の作業ディレクトリに`pdf`というサブディレクトリが作成されます。
`pdf`には3つの主なサブディレクトリがあります：`frontend`、`backend`、および`demo`。
コードエディタで`pdf`を開くと、以下のようになります：

![ディレクトリ構造](https://gradio-builds.s3.amazonaws.com/assets/pdf-guide/CodeStructure.png)

ヒント：このデモでは、現在のカスタムGradioコンポーネントからテンプレート化していません。`gradio cc show`を使用して利用可能なテンプレートのリストを表示し、`--template`オプションにテンプレート名を渡すことができます。例えば、`gradio cc create <Name> --template <foo>`

## ステップ2：フロントエンド - JavaScript依存関係の変更

PDFをフロントエンドで表示するために[pdfjs](https://mozilla.github.io/pdf.js/)JavaScriptライブラリを使用します。
まず、フロントエンドプロジェクトの依存関係に追加し、他のいくつかのプロジェクトも追加しましょう。

`frontend`ディレクトリ内で、`npm install @gradio/client @gradio/upload @gradio/icons @gradio/button`および`npm install --save-dev pdfjs-dist@3.11.174`を実行します。
また、`npm uninstall @zerodevx/svelte-json-view`を実行して`@zerodevx/svelte-json-view`依存関係をアンインストールしましょう。

完全な`package.json`は以下のようになります：

```json
{
  "name": "gradio_pdf",
  "version": "0.2.0",
  "description": "PDF表示用のGradioコンポーネント",
  "type": "module",
  "author": "",
  "license": "ISC",
  "private": false,
  "main_changeset": true,
  "exports": {
    ".": "./Index.svelte",
    "./example": "./Example.svelte",
    "./package.json": "./package.json"
  },
  "devDependencies": {
    "pdfjs-dist": "3.11.174"
  },
  "dependencies": {
    "@gradio/atoms": "0.2.0",
    "@gradio/statustracker": "0.3.0",
    "@gradio/utils": "0.2.0",
    "@gradio/client": "0.7.1",
    "@gradio/upload": "0.3.2",
    "@gradio/icons": "0.2.0",
    "@gradio/button": "0.2.3",
    "pdfjs-dist": "3.11.174"
  }
}
```

ヒント：`npm install`を実行すると、パッケージの最新バージョンがインストールされます。`npm install package@<version>`で特定バージョンをインストールできます。すべてのGradioJavaScriptパッケージのドキュメントは[こちら](https://www.gradio.app/main/docs/js)で確認できます。APIが変更される可能性があるため、私と同じバージョンを使用することをお勧めします。

`Index.svelte`に移動し、`JSONView`の言及を削除します

```ts
import { JsonView } from "@zerodevx/svelte-json-view";
```

```svelte
<JsonView json={value} />
```

## ステップ3：フロントエンド - 開発サーバーの起動

`dev`コマンドを実行して開発サーバーを起動します。
これにより、`frontend`および`backend`ディレクトリへの変更が起動したアプリに即座に反映される環境で、`demo/app.py`のデモが開きます。

開発サーバーを起動した後、`Frontend Server (Go here): ...`と表示されたリンクがコンソールに印刷されるはずです。

![](https://gradio-builds.s3.amazonaws.com/assets/pdf-guide/dev_server_terminal.png)

以下が表示されるはずです：

![](https://gradio-builds.s3.amazonaws.com/assets/pdf-guide/frontend_start.png)

まだ驚くべきものではありませんが、コーディングの準備が整いました！

## ステップ4：フロントエンド - 基本スケルトン

まず、フロントエンドのスケルトンを書き、次にPDFレンダリングロジックを追加します。
以下のインポートを追加し、次のプロパティを`<script>`タグのファイルの上部に公開します。
コードエディタからいくつかの警告が表示されるかもしれません。
それでも構いません。

```ts
    import { tick } from "svelte";
    import type { Gradio } from "@gradio/utils";
    import { Block, BlockLabel } from "@gradio/atoms";
    import { File } from "@gradio/icons";
    import { StatusTracker } from "@gradio/statustracker";
    import type { LoadingStatus } from "@gradio/statustracker";
    import type { FileData } from "@gradio/client";
    import { Upload, ModifyUpload } from "@gradio/upload";

	export let elem_id = "";
	export let elem_classes: string[] = [];
	export let visible = true;
	export let value: FileData | null = null;
	export let container = true;
	export let scale: number | null = null;
	export let root: string;
	export let height: number | null = 500;
	export let label: string;
	export let proxy_url: string;
	export let min_width: number | undefined = undefined;
	export let loading_status: LoadingStatus;
	export let gradio: Gradio<{
		change: never;
		upload: never;
	}>;

    let _value = value;
    let old_value = _value;
```

ヒント：ここで渡される`gradio`オブジェクトには、アプリケーションに関するいくつかのメタデータおよびいくつかのユーティリティメソッドが含まれています。これらのユーティリティの1つはディスパッチメソッドです。PDFが変更または更新されたときに変更およびアップロードイベントをディスパッチしたいです。この行は、これらのみがディスパッチするイベントであることを型ヒントを提供します。

すでにロードされていない場合、ユーザーがPDFドキュメントをアップロードできるようにフロントエンドコンポーネントを機能させたいです。
ロードされている場合は、新しいドキュメントをアップロードできるようにする「クリア」ボタンの下にそれを表示したいです。
これを行うために、`@gradio/upload`パッケージに含まれる`Upload`および`ModifyUpload`コンポーネントを使用します。
`</script>`タグの下で、現在のコードをすべて削除し、以下を追加します：

```svelte
<Block {visible} {elem_id} {elem_classes} {container} {scale} {min_width}>
    {#if loading_status}
        <StatusTracker
            autoscroll={gradio.autoscroll}
            i18n={gradio.i18n}
            {...loading_status}
        />
    {/if}
    <BlockLabel
        show_label={label !== null}
        Icon={File}
        float={value === null}
        label={label || "File"}
    />
    {#if _value}
        <ModifyUpload i18n={gradio.i18n} absolute />
    {:else}
        <Upload
            filetype={"application/pdf"}
            file_count="single"
            {root}
        >
            PDFをアップロード
        </Upload>
    {/if}
</Block>
```

現在の変更を保存した後、アプリにナビゲートすると、以下が表示されるはずです：

![](https://gradio-builds.s3.amazonaws.com/assets/pdf-guide/frontend_1.png)

## ステップ5：フロントエンド - より良いアップロードテキスト

`PDFをアップロード`テキストは少し小さく、質素に見えます。
カスタマイズしましょう！

`PdfUploadText.svelte`という新しいファイルを作成し、次のコードをコピーします。
これは、いくつかのカスタムスタイリングを持つ「アップロードテキスト」を表示する新しいdivを作成しています。

ヒント：ここでは、Gradioコアの既存のCSS変数`var(--size-60)`および`var(--body-text-color-subdued)`を活用していることに注目してください。これにより、ライトモードとダークモードの両方で、またGradioのビルトインテーマと併用して、コンポーネントがうまく機能します。

```svelte
<script lang="ts">
	import { Upload as UploadIcon } from "@gradio/icons";
	export let hovered = false;

</script>

<div class="wrap">
	<span class="icon-wrap" class:hovered><UploadIcon /> </span>
    PDFをドロップ
    <span class="or">- または -</span>
    クリックしてアップロード
</div>

<style>
	.wrap {
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		min-height: var(--size-60);
		color: var(--block-label-text-color);
		line-height: var(--line-md);
		height: 100%;
		padding-top: var(--size-3);
	}

	.or {
		color: var(--body-text-color-subdued);
		display: flex;
	}

	.icon-wrap {
		width: 30px;
		margin-bottom: var(--spacing-lg);
	}

	@media (--screen-md) {
		.wrap {
			font-size: var(--text-lg);
		}
	}

	.hovered {
		color: var(--color-accent);
	}
</style>
```

`<script>`で`PdfUploadText.svelte`をインポートし、`Upload`コンポーネントに渡しましょう！

```svelte
 	import PdfUploadText from "./PdfUploadText.svelte";

...

    <Upload
        filetype={"application/pdf"}
        file_count="single"
        {root}
    >
        <PdfUploadText />
    </Upload>
```

コードを保存した後、フロントエンドは以下のように見えるはずです：

![](https://gradio-builds.s3.amazonaws.com/assets/pdf-guide/better_upload.png)

## ステップ6：PDFレンダリングロジック

これが最も高度なJavaScriptの部分です。
私がそれを理解するまでに少し時間がかかりました！
問題があっても落胆しないでください。重要なことは、 discouragement されないことです💪
必要に応じてGradio [Discord](https://discord.gg/hugging-face-879548962464493619)で助けを求めてください。

これで、`pdfjs`をインポートし、mozilla CDNからPDFワーカーのコードをロードすることから始めましょう。

```ts
 	import pdfjsLib from "pdfjs-dist";
    ...
    pdfjsLib.GlobalWorkerOptions.workerSrc =  "https://cdn.bootcss.com/pdf.js/3.11.174/pdf.worker.js";
```

また、以下の変数も作成します：

```ts
    let pdfDoc;
    let numPages = 1;
    let currentPage = 1;
    let canvasRef;
```

今、`pdfjs`を使用して、PDFの指定されたページを`html`ドキュメントにレンダリングします。
次のコードを`Index.svelte`に追加します：

```ts
    async function get_doc(value: FileData) {
        const loadingTask = pdfjsLib.getDocument(value.url);
        pdfDoc = await loadingTask.promise;
        numPages = pdfDoc.numPages;
        render_page();
    }

    function render_page() {
    // PDFの特定のページをキャンバスにレンダリング
        pdfDoc.getPage(currentPage).then(page => {
            const ctx  = canvasRef.getContext('2d')
            ctx.clearRect(0, 0, canvasRef.width, canvasRef.height);
            let viewport = page.getViewport({ scale: 1 });
            let scale = height / viewport.height;
            viewport = page.getViewport({ scale: scale });

            const renderContext = {
                canvasContext: ctx,
                viewport,
            };
            canvasRef.width = viewport.width;
            canvasRef.height = viewport.height;
            page.render(renderContext);
        });
    }

    // 値が変更されると、currentPageのPDFをレンダリング
    $: if(JSON.stringify(old_value) != JSON.stringify(_value)) {
        if (_value){
            get_doc(_value);
        }
        old_value = _value;
        gradio.dispatch("change");
    }
```

ヒント：Svelteの`$:`構文は、リアクティブなステートメントを宣言する方法です。ステートメントの入力のいずれかが変更されると、Svelteは自動的にそのステートメントを再実行します。

今、`ModifyUpload`コンポーネントの下に`canvas`を配置します：

```svelte
<div class="pdf-canvas" style="height: {height}px">
    <canvas bind:this={canvasRef}></canvas>
</div>
```

そして、次のスタイルを`<style>`タグに追加します：

```svelte
<style>
    .pdf-canvas {
        display: flex;
        justify-content: center;
        align-items: center;
    }
</style>
```

## ステップ7：ファイルアップロードとクリアの処理

今、楽しい部分 - ファイルがアップロードされたときに実際にPDFをレンダリング！
次の関数を`<script>`タグに追加します：

```ts
    async function handle_clear() {
        _value = null;
        await tick();
        gradio.dispatch("change");
    }

    async function handle_upload({detail}: CustomEvent<FileData>): Promise<void> {
        value = detail;
        await tick();
        gradio.dispatch("change");
        gradio.dispatch("upload");
    }
```

ヒント：`gradio.dispatch`メソッドは、実際にはバックエンドで`change`または`upload`イベントをトリガーしています。コンポーネントのバックエンドで定義されたすべてのイベントについては、ステップ9でこれを行う方法を説明します。少なくとも1つの`gradio.dispatch("<event-name>")`呼び出しが必要です。これらは`gradio`イベントと呼ばれ、Gradioアプリケーション全体からリッスンできます。`dispatch`関数で組み込みの`svelte`イベントをディスパッチできます。これらのイベントは、コンポーネントの直接の親からのみリッスンできます。[公式ドキュメント](https://learn.svelte.dev/tutorial/component-events)でSvelteイベントについて学んでください。

今、`Upload`コンポーネントがファイルをアップロードするたびに、そして`ModifyUpload`コンポーネントが現在のファイルをクリアするたびに、これらの関数を実行します。`<Upload>`コンポーネントは、アップロードされたファイルに対応する`FileData`型のペイロードで`load`イベントをディスパッチします。`on:load`構文は、イベントに応じてこの関数を自動的に実行するようにSvelteに伝えます。

```svelte
    <ModifyUpload i18n={gradio.i18n} on:clear={handle_clear} absolute />
    
    ...
    
    <Upload
        on:load={handle_upload}
        filetype={"application/pdf"}
        file_count="single"
        {root}
    >
        <PdfUploadText/>
    </Upload>
```

おめでとうございます！機能するPDFアップローダーができました！

![アップロード-gif](https://gradio-builds.s3.amazonaws.com/assets/pdf-guide/pdf_component_gif_docs.gif)

## ステップ8：ページをナビゲートするためのボタン追加

複数のページを持つPDFドキュメントをユーザーがアップロードした場合、最初のページのみを表示できます。
ページをナビゲートするのに役立ついくつかのボタンを追加しましょう。
通常のGradioボタンのように見えるように、`@gradio/button`から`BaseButton`を使用します。

`BaseButton`をインポートし、PDFの次ページと前ページをレンダリングする次の関数を追加します。

```ts
    import { BaseButton } from "@gradio/button";

    ...

    function next_page() {
        if (currentPage >= numPages) {
            return;
        }
        currentPage++;
        render_page();
    }

    function prev_page() {
        if (currentPage == 1) {
            return;
        }
        currentPage--;
        render_page();
    }
```

今、それらを別の`<div>`でキャンバスの下に追加します

```svelte
    ...

    <ModifyUpload i18n={gradio.i18n} on:clear={handle_clear} absolute />
    <div class="pdf-canvas" style="height: {height}px">
        <canvas bind:this={canvasRef}></canvas>
    </div>
    <div class="button-row">
        <BaseButton on:click={prev_page}>
            ⬅️
        </BaseButton>
        <span class="page-count"> {currentPage} / {numPages} </span>
        <BaseButton on:click={next_page}>
            ➡️
        </BaseButton>
    </div>
    
    ...

<style>
    .button-row {
        display: flex;
        flex-direction: row;
        width: 100%;
        justify-content: center;
        align-items: center;
    }

    .page-count {
        margin: 0 10px;
        font-family: var(--font-mono);
    }
```

おめでとうございます！フロントエンドはほぼ完成です🎉

![マルチページPDF-gif](https://gradio-builds.s3.amazonaws.com/assets/pdf-guide/pdf_multipage.gif)

## ステップ8.5：例ビュー

`gr.Interface`または`gr.Examples`で`example`として使用される場合、ユーザーはPDFのプレビューを取得したいでしょう。

これを行うために、`Index.svelte`のPDFレンダリングロジックの一部を`Example.svelte`に追加します。

```svelte
<script lang="ts">
	export let value: string;
	export let type: "gallery" | "table";
	export let selected = false;
	import pdfjsLib from "pdfjs-dist";
	pdfjsLib.GlobalWorkerOptions.workerSrc =  "https://cdn.bootcss.com/pdf.js/3.11.174/pdf.worker.js";
	
	let pdfDoc;
	let canvasRef;

	async function get_doc(url: string) {
		const loadingTask = pdfjsLib.getDocument(url);
		pdfDoc = await loadingTask.promise;
		renderPage();
		}

	function renderPage() {
		// PDFの特定のページをキャンバスにレンダリング
			pdfDoc.getPage(1).then(page => {
				const ctx  = canvasRef.getContext('2d')
				ctx.clearRect(0, 0, canvasRef.width, canvasRef.height);
				
				const viewport = page.getViewport({ scale: 0.2 });
				
				const renderContext = {
					canvasContext: ctx,
					viewport
				};
				canvasRef.width = viewport.width;
				canvasRef.height = viewport.height;
				page.render(renderContext);
			});
		}
	
	$: get_doc(value);
</script>

<div
	class:table={type === "table"}
	class:gallery={type === "gallery"}
	class:selected
	style="justify-content: center; align-items: center; display: flex; flex-direction: column;"
>
	<canvas bind:this={canvasRef}></canvas>
</div>

<style>
	.gallery {
		padding: var(--size-1) var(--size-2);
	}
</style>
```

ヒント：読者のための演習 - `Index.svelte`と`Example.svelte`の間のコードの重複を減らす😊

次のステップでバックエンドコードに変更を加えるまで、例をレンダリングすることはできません！

## ステップ9：バックエンド

必要なバックエンド変更は小さいです。
あと少しです！

以下を行います：
* コンポーネントに`change`および`upload`イベントを追加します。
* ユーザーがPDFの高さを制御できるようにする`height`プロパティを追加します。
* コンポーネントの`data_model`を`FileData`に設定します。これにより、Gradioは当コンポーネントによって処理されるファイルを自動的にキャッシュし、安全に提供できます。
* アップロードされたPDFのパスに対応する文字列を返すように`preprocess`メソッドを変更します。
* イベントハンドラーで作成されたPDFへのパスを`FileData`に変換するように`postprocess`を変更します。

すべてが終わり、完了したら、コンポーネントのバックエンドコードは以下のようになるはずです：

```python
from __future__ import annotations
from typing import Any, Callable, TYPE_CHECKING

from gradio.components.base import Component
from gradio.data_classes import FileData
from gradio import processing_utils
if TYPE_CHECKING:
    from gradio.components import Timer

class PDF(Component):

    EVENTS = ["change", "upload"]

    data_model = FileData

    def __init__(self, value: Any = None, *,
                 height: int | None = None,
                 label: str | I18nData | None = None,
                 info: str | I18nData | None = None,
                 show_label: bool | None = None,
                 container: bool = True,
                 scale: int | None = None,
                 min_width: int | None = None,
                 interactive: bool | None = None,
                 visible: bool = True,
                 elem_id: str | None = None,
                 elem_classes: list[str] | str | None = None,
                 render: bool = True,
                 load_fn: Callable[..., Any] | None = None,
                 every: Timer | float | None = None):
        super().__init__(value, label=label, info=info,
                         show_label=show_label, container=container,
                         scale=scale, min_width=min_width,
                         interactive=interactive, visible=visible,
                         elem_id=elem_id, elem_classes=elem_classes,
                         render=render, load_fn=load_fn, every=every)
        self.height = height

    def preprocess(self, payload: FileData) -> str:
        return payload.path

    def postprocess(self, value: str | None) -> FileData:
        if not value:
            return None
        return FileData(path=value)

    def example_payload(self):
        return "https://gradio-builds.s3.amazonaws.com/assets/pdf-guide/fw9.pdf"

    def example_value(self):
        return "https://gradio-builds.s3.amazonaws.com/assets/pdf-guide/fw9.pdf"
```

## ステップ10：デモを追加して公開！

バックエンドコードをテストするために、Hugging Face Transformersでドキュメント質問回答を実行するより複雑なデモを追加しましょう。

`demo`ディレクトリに、次のパッケージを含む`requirements.txt`ファイルを作成します

```
torch
transformers
pdf2image
pytesseract
```

ヒント：自分でインストールし、開発サーバーを再起動することを忘れないでください！`pdf2image`の追加の非Python依存関係をインストールする必要があるかもしれません。[こちら](https://pypi.org/project/pdf2image/)を参照してください。問題がある場合は、独自のデモを書いてください。

```python
import gradio as gr
from gradio_pdf import PDF
from pdf2image import convert_from_path
from transformers import pipeline
from pathlib import Path

dir_ = Path(__file__).parent

p = pipeline(
    "document-question-answering",
    model="impira/layoutlm-document-qa",
)

def qa(question: str, doc: str) -> str:
    img = convert_from_path(doc)[0]
    output = p(img, question)
    return sorted(output, key=lambda x: x["score"], reverse=True)[0]['answer']


demo = gr.Interface(
    qa,
    [gr.Textbox(label="質問"), PDF(label="ドキュメント")],
    gr.Textbox(),
)

demo.launch()
```

以下でデモの実動作をご覧ください！

<video autoplay muted loop>
  <source src="https://gradio-builds.s3.amazonaws.com/assets/pdf-guide/PDFDemo.mov" type="video/mp4" />
</video>

最後に、`gradio cc build`でコンポーネントをビルドし、`gradio cc publish`コマンドで公開しましょう！
これにより、コンポーネントを[PyPi](https://pypi.org/)および[HuggingFace Spaces](https://huggingface.co/spaces)にアップロードするプロセスが案内されます。

ヒント：HuggingFaceスペースの`Dockerfile`に次の行を追加する必要があるかもしれません。

```Dockerfile
RUN mkdir -p /tmp/cache/
RUN chmod a+rwx -R /tmp/cache/
RUN apt-get update && apt-get install -y poppler-utils tesseract-ocr

ENV TRANSFORMERS_CACHE=/tmp/cache/
```

## 結論

**任意の**Gradio 4.0アプリで新しいコンポーネントを使用するには、pipでインストールするだけです。例えば、`pip install gradio-pdf`。その後、組み込みの`gr.File()`コンポーネントと同様に使用できます（ただし、PDFファイルのみを受け取り表示します）。

Blocks APIを使用したシンプルなデモ：

```python
import gradio as gr
from gradio_pdf import PDF

with gr.Blocks() as demo:
    pdf = PDF(label="PDFをアップロード", interactive=True)
    name = gr.Textbox()
    pdf.upload(lambda f: f, pdf, name)

demo.launch()
```

このチュートリアルをお楽しみいただけたでしょうか！
コンポーネントの完全なソースコードは[こちら](https://huggingface.co/spaces/freddyaboulton/gradio_pdf/tree/main/src)です。
[HuggingFace Discord](https://discord.gg/hugging-face-879548962464493619)でGradioコミュニティに連絡することをためらわないでください。
