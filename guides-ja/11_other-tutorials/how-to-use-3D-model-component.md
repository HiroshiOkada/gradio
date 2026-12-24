# 3Dモデルコンポーネントの使用方法

関連スペース: https://huggingface.co/spaces/gradio/Model3D, https://huggingface.co/spaces/gradio/PIFu-Clothed-Human-Digitization, https://huggingface.co/spaces/gradio/dpt-depth-estimation-3d-obj
Tags: VISION, IMAGE

## はじめに

3Dモデルは機械学習でますます人気を得ており、実験するための最も楽しいデモのいくつかを構成しています。`gradio`を使用すると、3D画像モデルのデモを簡単に構築し、誰でも共有できます。Gradio 3D Modelコンポーネントは、以下を含む3つのファイルタイプを受け付けます：_.obj_、_.glb_、& _.gltf_。

このガイドでは、数行のコードで3D画像モデルのデモを構築する方法を示します。以下のようなものです。クリック、ドラッグ、ズームして3Dオブジェクトを操作してください：

<gradio-app space="gradio/Model3D"> </gradio-app>

### 前提条件

`gradio`Pythonパッケージが既に[インストール](https://gradio.app/guides/quickstart)されていることを確認してください。

## コードを見てみる

上記の最小限のインターフェースの作成方法を見てみましょう。この場合、予測関数は元の3Dモデルメッシュを返すだけですが、この関数を変更して機械学習モデルの推論を実行できます。より複雑な例を以下で見ます。

```python
import gradio as gr
import os


def load_mesh(mesh_file_name):
    return mesh_file_name


demo = gr.Interface(
    fn=load_mesh,
    inputs=gr.Model3D(),
    outputs=gr.Model3D(
            clear_color=[0.0, 0.0, 0.0, 0.0],  label="3Dモデル"),
    examples=[
        [os.path.join(os.path.dirname(__file__), "files/Bunny.obj")],
        [os.path.join(os.path.dirname(__file__), "files/Duck.glb")],
        [os.path.join(os.path.dirname(__file__), "files/Fox.gltf")],
        [os.path.join(os.path.dirname(__file__), "files/face.obj")],
    ],
)

if __name__ == "__main__":
    demo.launch()
```

上記のコードを分解しましょう：

`load_mesh`: これは私たちの「予測」関数で、シンプルのために、この関数は3Dモデルメッシュを受け取って返します。

インターフェースの作成：

- `fn`: ユーザーが送信をクリックしたときに使用される予測関数。私たちの場合、これは`load_mesh`関数です。
- `inputs`: model3D入力コンポーネントを作成します。入力はアップロードされたファイルを{str}ファイルパスとして受け付けます。
- `outputs`: model3D出力コンポーネントを作成します。出力コンポーネントもファイルを{str}ファイルパスとして受け付けます。
  - `clear_color`: 3Dモデルキャンバスの背景色です。RGBa値を受け付けます。
  - `label`: コンポーネントの左上に表示されるラベル。
- `examples`: 3Dモデルファイルのリスト。3Dモデルコンポーネントは_.obj_、_.glb_、& _.gltf_ファイルタイプを受け付けられます。
- `cache_examples`: 例の予測出力を保存して、推論時間を節約します。

## より複雑なModel3Dデモの探索：

以下は、DPTモデルを使用して画像の深さを予測し、3Dポイントクラウドを使用して3Dオブジェクトを作成するデモです。コードやモデル予測関数のヒントについては、[app.py](https://huggingface.co/spaces/gradio/dpt-depth-estimation-3d-obj/blob/main/app.py)ファイルをご覧ください。
<gradio-app space="gradio/dpt-depth-estimation-3d-obj"> </gradio-app>

---

これで完了です！これだけです -- Model3Dモデルのインターフェースを構築するために必要なすべてコードです。以下は役立つ参照です：

- Gradioの["Getting Started"ガイド](https://gradio.app/getting_started/)
- 最初の[3D Modelデモ](https://huggingface.co/spaces/gradio/Model3D)と[完全なコード](https://huggingface.co/spaces/gradio/Model3D/tree/main)（Hugging Faceスペース上）
