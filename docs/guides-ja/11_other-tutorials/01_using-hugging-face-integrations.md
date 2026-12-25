# Hugging Faceインテグレーションの使用

関連スペース: https://huggingface.co/spaces/gradio/en2es
Tags: HUB, SPACES, EMBED

<a href="https://huggingface.co/osanseviero">Omar Sanseviero</a> 🦙 によって貢献

## はじめに

Hugging Face Hubは、数十万の[モデル](https://huggingface.co/models)、[データセット](https://huggingface.co/datasets)、[デモ](https://huggingface.co/spaces)（スペースとも呼ばれます）を保持する中心的なプラットフォームです。

Gradioには、Hub上の既存のモデルとスペースを活用することを極めて容易にする複数の機能があります。このガイドでは、これらの機能を順を追って説明します。

## Hugging Face推論エンドポイントを使用したデモ

Hugging Faceには[サーバーレス推論エンドポイント](https://huggingface.co/docs/api-inference/index)と呼ばれるサービスがあり、Hub上のモデルにHTTPリクエストを送信できます。APIには寛容な無料ティアがあり、本番環境で使用する場合は[専用推論エンドポイント](https://huggingface.co/inference-endpoints/dedicated)に切り替えることができます。Gradioはサーバーレス推論エンドポイントに直接統合されているため、モデルの名前（例：`Helsinki-NLP/opus-mt-en-es`）を指定するだけでデモを作成できます。以下のようにします：

```python
import gradio as gr

demo = gr.load("Helsinki-NLP/opus-mt-en-es", src="models")

demo.launch()
```

推論エンドポイントでサポートされているすべてのHugging Faceモデルについて、Gradioは期待される入出力を自動的に推論し、基盤のサーバー呼び出しを行うため、予測関数を定義する必要はありません。

モデル名を指定し、`src`が`models`（Hugging Faceのモデルハブ）であることを状態するだけです。コンピュータでモデルを読み込んでいるわけではないため、依存関係（`gradio`以外）をインストールする必要はありません。

最初の推論が少し長くなることに気づくかもしれません。これは、推論エンドポイントがサーバーでモデルをロードしているためです。その後、いくつかのメリットが得られます：

- 推論が大幅に高速化されます。
- サーバーはリクエストをキャッシュします。
- 組み込みの自動スケーリングが得られます。

## SpacesでのGradioデモのホスティング

[Hugging Face Spaces](https://hf.co/spaces)では、誰でも自由にGradioデモをホストでき、Gradioデモのアップロードには数分かかります。[hf.co/new-space](https://huggingface.co/new-space)にアクセスし、Gradio SDKを選択し、`app.py`ファイルを作成するだけで完了です！ anyoneと共有できるデモができました。詳しくは、[ウェブサイトを使用してHugging Face Spacesにホストする方法](https://huggingface.co/blog/gradio-spaces)ガイドをお読みください。

 alternatively、[huggingface_hubクライアントライブラリ](https://huggingface.co/docs/huggingface_hub/index)ライブラリを使用して、プログラムでスペースを作成することもできます。以下は例です：

```python
from huggingface_hub import (
    create_repo,
    get_full_repo_name,
    upload_file,
)
create_repo(name=target_space_name, token=hf_token, repo_type="space", space_sdk="gradio")
repo_name = get_full_repo_name(model_id=target_space_name, token=hf_token)
file_url = upload_file(
    path_or_fileobj="file.txt",
    path_in_repo="app.py",
    repo_id=repo_name,
    repo_type="space",
    token=hf_token,
)
```

ここで、`create_repo`はそのアカウントの書き込みトークンを使用して、特定のアカウントの下のターゲット名でgradioリポジトリを作成します。`repo_name`は関連リポジトリのフルリポジトリ名を取得します。最後に`upload_file`は、`app.py`という名前のリポジトリ内のファイルをアップロードします。

## Spacesからのデモのロード

Hugging Face Spaces上の既存のGradioデモを使用してリミックスすることもできます。例えば、Spaces上の2つの既存のGradioデモを取得し、それらを別々のタブとして配置して新しいデモを作成できます。この新しいデモをローカルで実行するか、Spacesにアップロードして、リミックスして新しいデモを作成するための無限の可能性を可能にします！

以下は、まさにそれを行う例です：

```python
import gradio as gr

with gr.Blocks() as demo:
  with gr.Tab("スペイン語に翻訳"):
    gr.load("gradio/en2es", src="spaces")
  with gr.Tab("フランス語に翻訳"):
    gr.load("abidlabs/en2fr", src="spaces")

demo.launch()
```

`gr.load()`を使用することに注目してください。これは推論エンドポイントを使用してモデルをロードするために使用したのと同じメソッドです。ただし、ここでは`src`が`spaces`（Hugging Face Spaces）であることを指定します。

注：この方法でスペースをロードすると、元のスペースとわずかな差異が生じる可能性があります。具体的には、テーマやカスタムCSS/JSなど、Blocks全体に適用される属性はロードされません。ロードするスペースからこれらのプロパティを独自の`Blocks`オブジェクトにコピーできます。

## `transformers`の`Pipeline`を使用したデモ

Hugging Faceの人気の`transformers`ライブラリには、一般的なタスクのシンプルなAPIを提供するための複雑なコードのほとんどを処理する非常に使いやすい抽象化、[`pipeline()`](https://huggingface.co/docs/transformers/v4.16.2/en/main_classes/pipelines#transformers.pipeline)があります。タスクと（オプションの）モデルを指定することで、既存のモデル围绕るデモを数行のPythonで構築できます：

```python
import gradio as gr

from transformers import pipeline

pipe = pipeline("translation", model="Helsinki-NLP/opus-mt-en-es")

def predict(text):
  return pipe(text)[0]["translation_text"]

demo = gr.Interface(
  fn=predict,
  inputs='text',
  outputs='text',
)

demo.launch()
```

しかし、実際には、`gradio`は`gradio.Interface.from_pipeline`メソッドを使用するだけで、入出力コンポーネントを指定する必要性を省略することで、さらに簡単に`pipeline`をデモに変換します：

```python
from transformers import pipeline
import gradio as gr

pipe = pipeline("translation", model="Helsinki-NLP/opus-mt-en-es")

demo = gr.Interface.from_pipeline(pipe)
demo.launch()
```

前のコードは、以下のインターフェースを生成します。ブラウザで今すぐ試すことができます：

<gradio-app space="gradio/en2es"></gradio-app>

## まとめ

これですべてです！GradioとHugging Faceがどのように連携するかをいくつかの方法で振り返ります：

1. `gr.load()`を使用して、モデルをロードせずに推論エンド围绕るデモを構築できます。
2. GUIを使用するか、完全にPythonで使用して、GradioデモをHugging Face Spacesにホストします。
3. `gr.load()`を使用して、Hugging Face Spacesからデモをロードして、新しいGradioデモをリミックスして作成します。
4. `from_pipeline()`を使用して、`transformers`パイプラインをGradioデモに変換します。

🤗
