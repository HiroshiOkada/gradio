# キュー

すべてのGradioアプリには、数千の同時ユーザーまでスケールする内蔵のキューシステムが付属しています。多くのイベントリスナーが重い処理を伴う可能性があるため、Gradioはバックエンドで各イベントリスラーを処理するキューを自動的に作成します。アプリ内のすべてのイベントリスナーには、到着するイベントを処理するためのキューが自動的にあります。

## キューの設定

デフォルトでは、各イベントリスナーは1つのリクエストのみを処理する独自のキューを持っています。これは2つの引数で設定できます：

- `concurrency_limit`: これは、イベントリスナーの同時実行数の最大値を設定します。デフォルトでは、`Blocks.queue()`で別途設定しない限り、制限は`1`です。`None`に設定することで制限なし（つまり、同時実行数の制限なし）にすることもできます。例えば：

```python
import gradio as gr

with gr.Blocks() as demo:
    prompt = gr.Textbox()
    image = gr.Image()
    generate_btn = gr.Button("Generate Image")
    generate_btn.click(image_gen, prompt, image, concurrency_limit=5)
```

上記のコードでは、このイベントリスナーに対して最大5つのリクエストが同時に処理されます。追加のリクエストは、スロットが利用可能になるまでキューに入れられます。

共有キューを使用して複数のイベントリスナーを管理したい場合は、`concurrency_id`引数を使用できます：

- `concurrency_id`: これにより、イベントリスナーに同じIDを割り当てることで、キューを共有できます。例えば、設定にGPUが2つしかないが、複数の関数がGPUアクセスを必要とする場合、それらの関数すべてに対して共有キューを作成できます。以下のようにします：

```python
import gradio as gr

with gr.Blocks() as demo:
    prompt = gr.Textbox()
    image = gr.Image()
    generate_btn_1 = gr.Button("Generate Image via model 1")
    generate_btn_2 = gr.Button("Generate Image via model 2")
    generate_btn_3 = gr.Button("Generate Image via model 3")
    generate_btn_1.click(image_gen_1, prompt, image, concurrency_limit=2, concurrency_id="gpu_queue")
    generate_btn_2.click(image_gen_2, prompt, image, concurrency_id="gpu_queue")
    generate_btn_3.click(image_gen_3, prompt, image, concurrency_id="gpu_queue")
```

この例では、3つのイベントリスナーはすべて`"gpu_queue"`で識別されるキューを共有します。キューは、`concurrency_limit`で定義されているように、同時に最大2つのリクエストを処理できます。

### 注

- イベントリスナーの同時実行制限をなくすには、`concurrency_limit=None`を設定します。これは、関数が外部APIを呼び出しており、リクエストのレート制限自体を処理する場合に役立ちます。
- すべてのキューのデフォルトの同時実行数制限は、`Blocks.queue()`の`default_concurrency_limit`パラメータを使用してグローバルに設定できます。

これらの設定により、Gradioアプリのキュー動作を簡単に管理できます。
