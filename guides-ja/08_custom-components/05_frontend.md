# フロントエンド 🌐⭐️

このガイドでは、カスタムコンポーネントのフロントエンドを実装するために必要なすべての情報をカバーします。

ヒント: GradioコンポーネントはSvelteを使用します。Svelteを書くのは楽しいです！まだお馴染みでない場合は、インタラクティブな[ガイド](https://learn.svelte.dev/tutorial/welcome-to-svelte)をチェックすることをお勧めします。

## ディレクトリ構造

フロントエンドコードには、最低でも3つのファイルが必要です：

* `Index.svelte`: これがメインのエクスポートで、コンポーネントのレイアウトとロジックが存在する場所です。
* `Example.svelte`: これはコンポーネントの例ビューが定義される場所です。

追加のファイルやサブディレクトリを追加してください。追加のモジュールをエクスポートしたい場合は、`package.json`ファイルを変更することを忘れないでください

```json
"exports": {
    ".": "./Index.svelte",
    "./example": "./Example.svelte",
    "./package.json": "./package.json"
},
```

## Index.svelteファイル

コンポーネントは、親Gradioアプリケーションから渡される次のpropsを公開する必要があります。

```typescript
import type { LoadingStatus } from "@gradio/statustracker";
import type { Gradio } from "@gradio/utils";

export let gradio: Gradio<{
    event_1: never;
    event_2: never;
}>;

export let elem_id = "";
export let elem_classes: string[] = [];
export let scale: number | null = null;
export let min_width: number | undefined = undefined;
export let loading_status: LoadingStatus | undefined = undefined;
export let mode: "static" | "interactive";
```

* `elem_id`と`elem_classes`は、Gradioアプリ開発者がPython`Blocks`クラスからカスタムCSSとJavaScriptでコンポーネントをターゲットにできるようにします。

* `scale`と`min_width`は、Gradioアプリ開発者がコンポーネントがUIで占有するスペースを制御できるようにします。

* `loading_status`は、イベントの出力であるときにコンポーネントの上にロードステータスを表示するために使用されます。

* `mode`は、親Gradioアプリが`interactive`または`static`バージョンのどちらを表示すべきかをコンポーネントに伝える方法です。

* `gradio`: `gradio`オブジェクトは親Gradioアプリケーションによって作成されます。国際化など、コンポーネントで有用なアプリケーションレベルの設定をいくつか保存します。コンポーネントからイベントをディスパッチするために使用しなければなりません。

最小限の`Index.svelte`ファイルは以下のようになります：

```svelte
<script lang="ts">
	import type { LoadingStatus } from "@gradio/statustracker";
    import { Block } from "@gradio/atoms";
	import { StatusTracker } from "@gradio/statustracker";
	import type { Gradio } from "@gradio/utils";

	export let gradio: Gradio<{
		event_1: never;
		event_2: never;
	}>;

    export let value = "";
	export let elem_id = "";
	export let elem_classes: string[] = [];
	export let scale: number | null = null;
	export let min_width: number | undefined = undefined;
	export let loading_status: LoadingStatus | undefined = undefined;
    export let mode: "static" | "interactive";
</script>

<Block
	visible={true}
	{elem_id}
	{elem_classes}
	{scale}
	{min_width}
	allow_overflow={false}
	padding={true}
>
	{#if loading_status}
		<StatusTracker
			autoscroll={gradio.autoscroll}
			i18n={gradio.i18n}
			{...loading_status}
		/>
	{/if}
    <p>{value}</p>
</Block>
```

## Example.svelteファイル

`Example.svelte`ファイルは、次のpropsを公開する必要があります：

```typescript
    export let value: string;
    export let type: "gallery" | "table";
    export let selected = false;
    export let index: number;
```

* `value`: 表示される例の値。

* `type`: 例が表示される方法に応じて、`"gallery"`または`"table"`のいずれかになる変数。`"gallery"`形式は、例が単一の入力コンポーネントに対応する場合に使用され、`"table"`形式は、ユーザーが複数の入力コンポーネントを持っており、例がすべてを埋める必要がある場合に使用されます。

* `selected`: ユーザーが特定の例を「選択」した場合に、selected変数を使用して例の表示方法を調整することもできます。

* `index`: 選択された値の現在のインデックス。

* 「例以外」のコンポーネントが受け取る追加のprops！

これがコード`Radio`コンポーネントの`Example.svelte`ファイルです：

```svelte
<script lang="ts">
	export let value: string;
	export let type: "gallery" | "table";
	export let selected = false;
</script>

<div
	class:table={type === "table"}
	class:gallery={type === "gallery"}
	class:selected
>
	{value}
</div>

<style>
	.gallery {
		padding: var(--size-1) var(--size-2);
	}
</style>
```

## ファイルの処理

コンポーネントがファイルを扱う場合、これらのファイルは**必ず**バックエンドサーバーにアップロードされます。
`@gradio/client` npmパッケージは、これを行うのを支援する`upload`と`prepare_files`ユーティリティ関数を提供します。

`prepare_files`関数は、ブラウザの`File`データ型をGradioの内部`FileData`型に変換します。
コンポーネントでアップロードされたファイルを追跡するために、`FileData`データを使用する必要があります。

`upload`関数は、`FileData`値の配列をサーバーにアップロードします。

以下は、`<input>`要素の値が変更されたときにファイルを読み込む例です。


```svelte
<script lang="ts">
    import { upload, prepare_files, type FileData } from "@gradio/client";
    export let root;
    export let value;
    let uploaded_files;

    async function handle_upload(file_data: FileData[]): Promise<void> {
        await tick();
        uploaded_files = await upload(file_data, root);
    }

    async function loadFiles(files: FileList): Promise<void> {
        let _files: File[] = Array.from(files);
        if (!files.length) {
            return;
        }
        if (file_count === "single") {
            _files = [files[0]];
        }
        let file_data = await prepare_files(_files);
        await handle_upload(file_data);
    }

    async function loadFilesFromUpload(e: Event): Promise<void> {
		const target = e.target;

		if (!target.files) return;
		await loadFiles(target.files);
	}
</script>

<input
    type="file"
    on:change={loadFilesFromUpload}
    multiple={true}
/>
```

コンポーネントは`root`という名前のpropを公開します。
これは親gradioアプリから渡され、ファイルがアップロードされ、取得されるベースURLを表します。

WASMサポートの場合、`Context`からupload関数を取得し、それを`upload`関数の3番目のパラメータとして渡す必要があります。

```typescript
<script lang="ts">
    import { getContext } from "svelte";
    const upload_fn = getContext<typeof upload_files>("upload_files");

    async function handle_upload(file_data: FileData[]): Promise<void> {
        await tick();
        await upload(file_data, root, upload_fn);
    }
</script>
```

## 既存のGradioコンポーネントの活用

Gradioのフロントエンドコンポーネントのほとんどは、JavaScriptパッケージリポジトリ[npm](https://www.npmjs.com/)で公開されています。
つまり、ファイルのアップロードなどの一般的なパターンを組み込みながら、時間を節約するために使用できます。
例えば、`@gradio/upload`パッケージには、Gradioサーバーにファイルを適切にアップロードするための`Upload`と`ModifyUpload`コンポーネントがあります。
以下は、PDFファイルをアップロードして表示するユーザーインターフェースを作成する方法です。

```svelte
<script>
	import { type FileData, Upload, ModifyUpload } from "@gradio/upload";
	import { Empty, UploadText, BlockLabel } from "@gradio/atoms";
</script>

<BlockLabel Icon={File} label={label || "PDF"} />
{#if value === null && interactive}
    <Upload
        filetype="application/pdf"
        on:load={handle_load}
        {root}
        >
        <UploadText type="file" i18n={gradio.i18n} />
    </Upload>
{:else if value !== null}
    {#if interactive}
        <ModifyUpload i18n={gradio.i18n} on:clear={handle_clear}/>
    {/if}
    <iframe title={value.orig_name || "PDF"} src={value.data} height="{height}px" width="100%"></iframe>
{:else}
    <Empty size="large"> <File/> </Empty>	
{/if}
```

既存のGradioコンポーネントを組み合わせることで、完全にユニークな体験を作成することもできます。
例えば、チャットボットの会話のギャラリーをレンダリングするなど。
可能性は無限です。JavaScriptパッケージのドキュメントは[こちら](https://gradio.app/main/docs/js)でお読みください。
今後数週間で、より多くのパッケージとドキュメントを追加していきます！

## Gradioコアのデザインシステムに合わせる

Storybook経由でコンポーネントライブラリを探索できます。コンポーネントをインタラクティブに操作し、さまざまな状態で見ることができます。

デザインカスタマイズに興味のある方は、カラーパレット、半径、間隔、および使用するアイコンで構成されるCSS変数を提供しています。これにより、カスタムコンポーネントをコアコンポーネントのスタイルと簡単に一致させることができます。このStorybookは、新しい追加や変更があれば定期的に更新されます。

[Storybookリンク](https://gradio.app/main/docs/js/storybook)

## カスタム設定

広大なviteエコシステムを活用したい場合、`gradio.config.js`ファイルを使用してコンポーネントのビルドプロセスを設定できます。これにより、tailwindcss、mdsvexなどのツールを利用できます。

現在、以下を設定できます：

Viteオプション：
- `plugins`: 使用するviteプラグインのリスト。

Svelteオプション：
- `preprocess`: 使用するsvelteプリプロセッサのリスト。
- `extensions`: `.svelte`ファイルにコンパイルするファイル拡張子のリスト。
- `build.target`: ビルドするターゲット。これは最新のJavaScript機能をサポートするために必要になる場合があります。詳細は[esbuildドキュメント](https://esbuild.github.io/api/#target)をご覧ください。

`gradio.config.js`ファイルは、コンポーネントの`frontend`ディレクトリのルートに配置する必要があります。新しいコンポーネントを作成すると、デフォルトの構成ファイルが作成されます。ただし、存在しない場合は、独自の構成ファイルを作成し、それを使用してコンポーネントのビルドプロセスをカスタマイズすることもできます。

### Viteプラグインの例

カスタムコンポーネントは、ビルドプロセスをカスタマイズするためにViteプラグインを使用できます。詳細は[Viteドキュメント](https://vitejs.dev/guide/using-plugins.html)をご覧ください。

ここでは、ユーティリティファーストのCSSフレームワークである[TailwindCSS](https://tailwindcss.com)を設定します。バージョン4のプリリリース版を使用してセットアップするのが最も簡単です。

```
npm install tailwindcss@next @tailwindcss/vite@next
```

`gradio.config.js`で：

```typescript
import tailwindcss from "@tailwindcss/vite";
export default {
    plugins: [tailwindcss()]
};
```

次に、次の内容で`style.css`ファイルを作成します：

```css
@import "tailwindcss";
```

このファイルを`Index.svelte`にインポートします。`@import`を含むCSSファイルをインポートする必要があり、`<style>`タグを使用して`@import`を直接使用することはできません。

```svelte
<script lang="ts">
[...]
import "./style.css";
[...]
</script>
```

### Svelteオプションの例

`gradio.config.js`では、Svelteコンパイルに適用されるいくつかのSvelteオプションを指定することもできます。この例では、[`mdsvex`](https://mdsvex.pngwn.io)のサポートを追加します。SvelteのMarkdownプリプロセッサです。

これを行うには、`gradio.config.js`の`svelte`オブジェクトに[Svelteプリプロセッサ](https://svelte.dev/docs/svelte-compiler#preprocess)を追加し、[`extensions`](https://github.com/sveltejs/vite-plugin-svelte/blob/HEAD/docs/config.md#config-file)フィールドを設定する必要があります。他のオプションは現在サポートされていません。

まず、`mdsvex`プラグインをインストールします：

```bash
npm install mdsvex
```

その後、`gradio.config.js`に以下を追加します：

```typescript
import { mdsvex } from "mdsvex";

export default {
    svelte: {
        preprocess: [
            mdsvex()
        ],
        extensions: [".svelte", ".svx"]
    }
};
```

これで、コンポーネントの`frontend`ディレクトリに`mdsvex`ドキュメントを作成でき、それらは`.svelte`ファイルにコンパイルされます。

```md
<!-- HelloWorld.svx -->

<script lang="ts">
    import { Block } from "@gradio/atoms";

    export let title = "Hello World";
</script>

<Block label="Hello World">

# {title}

これはマークダウンファイルです。

</Block>
```

その後、コンポーネントで`HelloWorld.svx`ファイルを使用できます：

```svelte
<script lang="ts">
    import HelloWorld from "./HelloWorld.svx";
</script>

<HelloWorld />
```

## 結論

これで、コンポーネントの楽しいフロントエンドを作成する方法がわかりました！
