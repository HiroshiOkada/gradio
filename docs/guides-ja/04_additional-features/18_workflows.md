# gr.Workflow

`gr.Workflow`は、Gradioに内蔵されたビジュアル・ノードベースのAIパイプラインビルダーです。ドラッグ・アンド・ドロップのキャンバス上で、Hugging Face Spaces、モデル、データセット、および独自のPython関数を連鎖できます：

<img width="1901" alt="image" src="https://github.com/user-attachments/assets/a77bf9a8-c264-4037-80e1-2b37c5e529d4" />

## クイックスタート

最もシンプルなWorkflowアプリ：

```python
import gradio as gr

gr.Workflow().launch()
```

アプリを開き、サイドバーからSpaces、モデル、データセットをキャンバスにドラッグして、ポートを接続し、**Run**をクリックします。ノードとエッジを追加、削除、変更すると、`workflow.json`ファイルが自動的に作成されます。別の場所に保存したい場合は、`graph=`を渡してください。コーディングエージェントを使用してこのファイルを作成または編集することもでき、プログラムでワークフローを作成できます。

`gr.Workflow`はすでに完全なGradioアプリであり、トップレベルで作成する必要があります。`gr.Blocks`コンテキスト内にネストすることはできません。

ローカルで実行する場合、`launch()`はプライベートな書き込みアクセスURLを出力します。そのURLを開いてワークフローを編集および保存します。通常のローカルURLと共有URLは実行専用です。すべての訪問者が見るワークフローに影響を与えるため、書き込みアクセスURLは非公開にしてください。

## Python関数のバインディング

`bind=`経由で独自のPython関数を渡し、それらはキャンバス上で呼び出し可能なノードとして表示されます。Gradioは関数シグネチャを検査して、入出力ポートを自動的に生成します。

```python
import gradio as gr

def summarize(text: str) -> str:
    return text[:200]

gr.Workflow(bind=[summarize]).launch()
```

辞書を使用して、ノードに明示的な名前を付けます：

```python
gr.Workflow(bind={"要約": summarize}).launch()
```

シグネチャ推論は意図的にシンプルです。`int`または`float`として注釈されたパラメータは`number`ポートになり、`bool`は`boolean`になり、文字列、注釈のないパラメータ、その他の注釈は`text`にデフォルトになります。Gradioは、最初に各バインドされた関数に対して1つの出力ポートを生成します。メディアポートまたは複数の出力の場合、ワークフローJSONで関数ノードのポートを明示的に定義します。

## コードでのエッジの定義

固定トポロジーで出荷したいパイプラインの場合、プログラムでエッジを宣言します：

```python
import gradio as gr

def clean(text: str) -> str:
    return text.strip().lower()

def tag(text: str) -> str:
    return f"[処理済み] {text}"

gr.Workflow(
    bind=[clean, tag],
    edges=[("clean", "tag")],
).launch()
```

各エッジは、`bind=`内の関数を参照する`(from_fn, to_fn)`タプルです。ノードに入力または出力が複数ある場合、特定のポートをターゲットにするには`"fn_name.port_label"`を使用します。それ以外の場合は、最初のポートが使用されます。接続されたポートが互換性のあるタイプであることを確認してください。

> **注**: `edges=`は、新しいワークフローを生成する間にバインドされたPython関数のみを接続します。Space、モデル、またはデータセットノードへのエッジを作成することはできず、ワークフローファイルが既に存在する場合は無視されます。`bind`と`edges`から初期トポロジーを再生成するには、ファイルを削除してください。

## JSONファイルからの読み込み

`graph=`パスを渡して、保存されたワークフロートポロジーを読み込みます。キャンバスは、ページ読み込みごとにファイルから読み取り、ノードとエッジを追加、削除、変更すると、自動的にファイルに戻して保存します。

```python
gr.Workflow(graph="workflow.json").launch()
```

ファイルがまだ存在しない場合、最初の承認された編集時に作成されます。`bind=`は、既存のグラフに関数を自動的に追加または配線しません。既存のグラフとバインドされた関数を組み合わせるには、キャンバスの**Functions**メニューから関数を追加するか、`"kind": "fn"`を持つ演算子を`bind`内のキーと完全に一致する`"fn"`値で含めます。

## ワークフローJSONフォーマット

ワークフローは、3つのノードコレクションを持つJSONファイルです：

```json
{
  "schema_version": "2",
  "name": "My Pipeline",
  "references": [
    {
      "id": "ref_prompt", "label": "プロンプト", "role": "reference",
      "asset_type": "text",
      "inputs":  [{"id": "in", "label": "テキスト", "type": "text"}],
      "outputs": [{"id": "out", "label": "テキスト", "type": "text"}]
    }
  ],
  "operators": [
    {
      "id": "op_flux", "label": "FLUX.1", "role": "operator",
      "kind": "model",
      "model_id": "black-forest-labs/FLUX.1-schnell",
      "endpoint": "text_to_image",
      "pipeline_tag": "text-to-image",
      "inputs":  [{"id": "prompt", "label": "プロンプト", "type": "text", "required": true}],
      "outputs": [{"id": "out_0", "label": "画像", "type": "image", "output_index": 0}]
    }
  ],
  "subjects": [
    {
      "id": "sub_img", "label": "出力画像", "role": "subject",
      "asset_type": "image",
      "inputs":  [{"id": "in", "label": "画像", "type": "image"}],
      "outputs": [{"id": "out", "label": "画像", "type": "image"}]
    }
  ],
  "edges": [
    {
      "id": "e1",
      "from_node_id": "ref_prompt", "from_port_id": "out",
      "to_node_id":   "op_flux",    "to_port_id":   "prompt",
      "type": "text"
    },
    {
      "id": "e2",
      "from_node_id": "op_flux", "from_port_id": "out_0",
      "to_node_id":   "sub_img", "to_port_id":   "in",
      "type": "image"
    }
  ]
}
```

ノード`data`は省略可能で、ジオメトリも同様です。各ノードに`x`と`y`を含めて、初めて開いたときにグラフがどのように配置されるかを制御します。省略すると、キャンバスが自動的に配置します。どちらの場合でも、配置は開始点にすぎません：各訪問者はカードをドラッグしてリサイズでき、その配置はファイルではなく自分のブラウザに保存され、`workflow.json`はそれと共に再書きされません。`height`はレンダリングされたカードから測定されます。`width`は、すべての閲覧者が開始するデフォルトです。誰もがカードをローカルでリサイズでき、編集者がリサイズすると、次回編集が保存されたときに新しいデフォルトになります。

| コレクション | 役割 |
|---|---|
| `references` | 入力 - アップロードされたファイル、編集可能なテキスト、リテラル値 |
| `operators` | 処理ステップ - Spaces、モデル、データセット、Python関数 |
| `subjects` | 出力 - 作成される結果 |

### 演算子の種類

| `kind` | 呼び出すもの |
|---|---|
| `"space"` | `gradio_client`を介したHub上のGradio Space。`space_id`と`endpoint`を設定 |
| `"model"` | `InferenceClient`を介したHugging Faceモデル。`model_id`とサポートされる`endpoint`（例えば`text_to_image`）を設定。`pipeline_tag`も、発見と古いグラフとの互換性のために保存されます |
| `"dataset"` | 1実行ごとにHubデータセットから1行。`row_index`入力で選択。`dataset_id`、`dataset_config`、および`dataset_split`を設定 |
| `"fn"` | `bind=`経由で渡されたキーと一致する`fn`値を持つPython関数 |

## ポートタイプ

ポートは型付けされており、キャンバスは接続を検証できます。サポートされているタイプ：

`image` · `audio` · `video` · `text` · `number` · `boolean` · `gallery` · `file` · `json` · `model3d` · `any`

`any`は、あらゆるポートタイプに接続できる互換性のフォールバックです。`file`と`any`は通常APIスキーマ推論からのもので、キャンバスピッカーのリファレンスまたはsubjectテンプレートとしては提供されません。

## ファンアウトパイプライン

1つのリファレンスが複数の演算子を同時に供給できます。インタラクティブキャンバスでワークフローを実行すると、同じ依存関係深度の演算子が並列に実行されます：

```python
# workflow.json抜粋 — 1つの製品写真 → 4つのFLUX Kontextブランチ
"edges": [
  {"from_node_id": "ref_product", ..., "to_node_id": "op_kontext_0", ...},
  {"from_node_id": "ref_product", ..., "to_node_id": "op_kontext_1", ...},
  {"from_node_id": "ref_product", ..., "to_node_id": "op_kontext_2", ...},
  {"from_node_id": "ref_product", ..., "to_node_id": "op_kontext_3", ...}
]
```

生成されたGradio APIを介して同じワークフローが呼び出されると、サーバーは現在これらのブランチを順次実行します。

## Spacesへのデプロイ

Workflowアプリは標準的なGradioアプリです。コードをSpaceにアップロードするか、ターミナルで単純に実行するだけで、Hugging Face Spacesにデプロイできます：

```
gradio deploy
```

[あなたのSpaceで](https://huggingface.co/docs/hub/en/spaces-oauth) `hf_oauth: true`を設定し、所有者が編集のために認証できるようにします。所有者ユーザー、または`write`または`admin`アクセスを持つ組織のメンバーは、ワークフローを編集して保存できます。他の訪問者は読み取り専用のキャンバスを取得し、OAuth識別子またはHugging Faceアクセストークンを使用してパイプラインを実行できます。OAuthが有効になっていない場合、Spaceは所有者を識別できないため、デプロイされたワークフローは実行専用 remainます。

## ZeroGPU上のgr.Workflow

Workflowアプリでは、2つの異なるものがGPU時間を使用できます。それぞれが独自の方法で設定されます：

- **Space、モデル、およびデータセットノード**は、誰かのハードウェアを呼び出します。ワークフローアプリ自体はCPUにとどまります。重要なのは、各呼び出しが*誰の*クォータに請求されるかです。
- **`kind: "fn"`ノード**は、ワークフローアプリ内で実行されます。それらの一つがGPU作業を行う場合、ワークフローアプリ自体がZeroGPU Spaceであり、`@spaces.GPU`は他のGradioアプリと全く同じように適用されます。以下に、キャンバス固有の詳細をいくつかカバーします。

### エラーリファレンス

ZeroGPUの失敗がどこから来るか、報告されるテキスト別に：

| メッセージ | 原因 | 修正 |
|---|---|---|
| `ZeroGPU illegal duration` — "The requested GPU duration (270s) is larger than the maximum allowed" | *乗算された*時間が呼び出し元の最大を超えています。引用された数字は、あなたのもの × ハードウェアファクターなので、ソースと一致しないことがあります。 | [`duration`のサイズ設定](#バインドされた関数での-duration-のサイズ設定) |
| `ZeroGPU quota exceeded` — "Space app has reached its GPU limit." | リクエストにビジタートークンが含まれていなかったため、Spaceの共有匿名割当に請求されました。 | [誰のクォータが支払うか](#誰のクォータが支払うか) — `hf_oauth`を有効化 |
| `ZeroGPU quota exceeded` — "You have exceeded your ZeroGPU runs limit." / "…quota (Ns requested vs. Ms left)" | サインインした呼び出し元のクォータが不足しています。 | [誰のクォータが支払うか](#誰のクォータが支払うか) |
| `ZeroGPU pending credits exceeded` — "You have too many ZeroGPU credits allocated to running tasks." | 一度にブックされた時間が多すぎます。連鎖ノードはそれぞれ独自のスロットを保持するため、オーバーサイズの`duration`は連鎖全体に乗算されます。 | [`duration`のサイズ設定](#バインドされた関数での-duration-のサイズ設定) |
| `ZeroGPU duration` — "GPU task is exceeding its requested duration and might be aborted" | `duration`は、ノードが実際に実行する作業に対して小さすぎます。 | [`duration`のサイズ設定](#バインドされた関数での-duration-のサイズ設定) |
| `ZeroGPU client warning` — "GPU device not used" | デコレータ関数はGPUに触れませんでした。通常、モデルはデコレータが見えないどこかで`cuda`に移動されています。 | [モジュールスコープでモデルをロード](#モジュールスコープでモデルをロード) |
| `RuntimeError: CUDA has been initialized before importing the` `spaces` `package.` | CUDAを初期化するインポートが`import spaces`の前に実行されました。 | [モジュールスコープでモデルをロード](#モジュールスコープでモデルをロード) |
| ノードが画像が期待される場所にパスや`{...}`をテキストとしてレンダリング | 関数が`PIL.Image`または裸のパスを返した、または出力ポートが`image`に型付けされていない。 | [入出力メディア](#バインドされた関数の入出力メディア) |

`ZeroGPU queue timeout` — "No GPU was available after 60s"は競合であり、構成の問題ではありません。再試行してください。

### 誰のクォータが支払うか

ほとんどのSpaceとモデルノードは[ZeroGPU](https://huggingface.co/docs/hub/spaces-zerogpu)またはHugging Face推論プロバイダー上で実行されるため、ワークフローの実行は誰かのGPUクォータを消費します。どのアカウントが支払うかは、各ノードが解決するトークンに依存し、この順になります：ノード自体に入力されたトークン、そうでなければビジターのOAuthトークン。ローカルでワークフローを実行する場合、保存されたHugging Faceトークンを使用します。サインインしていない訪問者は、匿名ティアにフォールバックします。これは1日数分のGPU時間であり、すぐにクォータエラーにヒットします。

これにより、`hf_oauth: true`は2つの別々の理由で必須になります。これなしでSpaceは所有者を識別できないため、誰もワークフローを編集できません — *そして*、すべての訪問者が共有IPベースの割当で匿名で実行されるため、パイプラインはすぐにクォータエラーで失敗し始めます。誰も編集させないつもりでも、有効にしてください：

```yaml
# SpaceのREADME.md
hf_oauth: true
```

ワークフローアプリ自体はGPUハードウェアを必要としません。他のSpaceへの呼び出しをオーケストレートするため、CPU基本が正しい選択です。`bind=`に渡した関数が独自のGPU作業を行わない限り。

### バインドされた関数での`duration`のサイズ設定

`@spaces.GPU(duration=N)`に書く数字は、呼び出し元のクォータと比較される数字**ではありません**。ZeroGPUは、Spaceが着地したGPUに応じたファクターで乗算します：

| ハードウェア | durationファクター |
|---|---|
| NVIDIA H200 | 1.0 |
| NVIDIA RTX PRO 6000 Blackwell | 1.5 |

したがって、Blackwellハードウェア上で`@spaces.GPU(duration=180)`は**270秒**をブッキングし、その270秒が、呼び出し元の割当と比較されるものです — そのため、ソース内の数字が快適に下回っているにもかかわらず、関数が許容される最大 duration を超えて却下される理由です。エラーメッセージは、乗算された数字を引用し、 yours ではありません。

算術を変更する2つのものがあります：

- `size="xlarge"`を渡すと、乗算子を完全にスキップするので、`duration=180`はちょうど180秒をブッキングします。これが安いと読んでください：xlarge呼び出しがクォータで却下された場合、ZeroGPUは数字を2倍に報告するため、xlargeスロットは割当に対して2倍カウントされるように見えます。
- `duration`を省略すると、乗算前に60秒を要求し、無制限スロットではありません。

**ノードごとに`duration`のサイズを設定し、パイプライン全体ではありません。** 各`fn`ノードは独自のGPUスロットをブッキングして解放する別の呼び出しであるため、3つの60秒ノードの連鎖は、1つの180秒ではなく、3つの60秒ブッキングです。ワークフローエグゼキューターに、連鎖ノード全体にdurationを合算する算術はありません。各ノードは個別にカウントされます。

### モジュールスコープでモデルをロード

インポート時に一度重みを読み込み、`cuda`に移動します。デコレータ関数内ではありません：

```python
import spaces  # CUDAを初期化する任何东西の前にimportする必要があります
import torch
from diffusers import AutoPipelineForText2Image

pipe = AutoPipelineForText2Image.from_pretrained(
    "stabilityai/sdxl-turbo", torch_dtype=torch.float16, variant="fp16"
).to("cuda")

@spaces.GPU(duration=60)
def illustrate(prompt: str) -> dict:
    return save(pipe(prompt=prompt, num_inference_steps=2).images[0])
```

ZeroGPUでは、`spaces`パッケージはそのモジュールスコープの`.to("cuda")`をインターセプトし、重みをパックし、GPUが実際に割り当てられたときに転送します。そのため、インポート時にGPU時間を消費しません。モデルを関数内で移動すると、代わりにすべての呼び出しで転送が繰り返され、それがブッキングした`duration`に対して請求されます。

`import spaces`は、CUDAを初期化する任何のインポートの前に来る必要があります。さもないと、起動時にエラーになります。ZeroGPUでは、`spaces`は`torch.cuda.is_available()`が`True`を返すように強制するため、通常`cuda` / `mps` / `cpu`の三元はthereで`cuda`に解決し、同じファイルがローカルで実行し続けます。

### バインドされた関数の入出力メディア

バインドされた関数の引数と戻り値は**そのまま**渡されます — Spaceとモデルノードが受け取るファイル強制の任何が`fn`ノードに対して実行されることはありません。3つの結果：

**メディアポートは`workflow.json`で明示的に宣言する必要があります。** シグネチャ推論は、すべてのバインドされた関数に`text`/`number`/`boolean`ポートと単一の出力を与えるため、画像を生成するノードは手動で型付けする必要があります：

```json
{
  "id": "op_illustrate", "label": "イラスト", "role": "operator",
  "kind": "fn", "fn": "illustrate",
  "inputs":  [{"id": "prompt", "label": "プロンプト", "type": "text", "required": true}],
  "outputs": [{"id": "out_0", "label": "イラスト", "type": "image"}]
}
```

**メディア引数は、パスではなく辞書として到着します。** 現在のタブでアップロードされた画像は`{"path": ..., "url": ...}`として到着しますが、上流のノードから連鎖された画像は、`path`キーを全く持たずに`{"url": "/gradio_api/file=<percent-encoded path>"}`として到着します。ファイルを開く前に正規化してください：

```python
from urllib.parse import unquote

def local_path(value):
    if isinstance(value, str):
        return value
    if path := value.get("path"):
        return path
    url = value.get("url") or ""
    return unquote(url.split("/gradio_api/file=", 1)[-1])
```

**メディアの戻り値はファイル辞書である必要があります。** `PIL.Image`を返すとシリアライズに失敗し、裸のパスを返すと文字列としてレンダリングされます。キャンバスは、`url`を持つ辞書からのみメディアをレンダリングします：

```python
from gradio_client import utils as client_utils

return {
    "path": path,
    "url": f"/gradio_api/file={client_utils.encode_file_path(path)}",
    "is_file": True,
}
```

`launch()`はすでにシステム一時ディレクトリを`allowed_paths`に追加するため、`tempfile.gettempdir()`に書き込むのは追加構成なしで機能します。それ以外のどこかに書かれたファイル — 例えば`./outputs`フォルダ — は、ディレクトリを明示的に渡す必要があり、そうでなければURLは403になります：

```python
gr.Workflow(graph="workflow.json", bind=[illustrate]).launch(allowed_paths=["outputs"])
```

### リファレンスアプリ

連鎖GPUワークフローの完全な例：アップロードされた写真は、1つのGPU関数ノードによってキャプション付けされ、それが生成するキャプションが2つ目のプロンプトになります。モジュールスコープでのロード、ノードごとの`duration`サイズ設定、明示的に型付けされたメディアポート、および1つのファイル内の両方のメディア変換を示します。

$demo_workflow_zerogpu_chain

ソースは[Space上](https://huggingface.co/spaces/gradio/workflow_zerogpu_chain/tree/main)にあります。

## アプリ表示

すべてのWorkflowアプリは、通常のGradioアプリとしてもレンダリングされます。各独立したパイプラインは`gr.Interface`のようにレイアウトされます — 非接続の入力と左側の**Run**ボタン、右側の出力 — ワークフローに複数のパイプラインがある場合、それぞれに1つのタブが割り当てられます。既に値を持っているリファレンスノードは、入力コンポーネントの開始値として表示されます。

隅っこの**App / Workflow**トグルは、2つの間のビューを切り替えます。書き込みアクセスを持つ訪問者はキャンバスに着陸します。その他のすべてはアプリに着陸し、トグルから読み取り専用のキャンバスを開くことができます。`?ui=app`または`?ui=canvas`をURLに追加してビューを強制できます。デプロイされたワークフローへのリンクを共有する際に役立ちます。

アプリビューは、ワークフローのAPIエンドポイントを裏付けるのと同じコンポーネントで構築されているため、同期しています。キャンバスでの編集を保存すると、両方が再構築されます。

## APIアクセス

すべてのWorkflowアプリはGradioアプリであり、標準的なGradio REST APIを介して接続されたパイプラインを公開することを意味します。1つ以上の出力（subject）ノードを含む各非接続パイプラインは、1つのエンドポイントを取得します。その名前は、最初のsubjectのラベルから派生します。例えば、最初のsubjectが「出力画像」とラベル付けされたパイプラインは、`/output_image`になります。

そのパイプラインに供給される未計算のリファレンスノードは、エンドポイントのパラメータになります。パイプラインに複数のsubjectがある場合、エンドポイントはsubject宣言順にすべてを返し、subjectごとに1つのエンドポイントを作成するわけではありません。正確なエンドポイント名、パラメータ、および戻り値を見るには、`client.view_api()`を使用してください：

```python
from gradio_client import Client

client = Client("your-username/my-workflow")
client.view_api()  # 利用可能なエンドポイントとそのパラメータを一覧表示

result = client.predict("a sunset over mountains", api_name="/output_image")
```

これは、Gradio Workflowsでモジュール式で複雑なアプリケーションを構築することを可能にするため、ワークフローをより大きなワークフロー内で再利用できることも意味します！
