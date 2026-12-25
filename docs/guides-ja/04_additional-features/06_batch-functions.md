# バッチ関数

Gradioは_バッチ_関数を渡す機能をサポートしています。バッチ関数は、入力のリストを受け取り、予測のリストを返す関数です。

例えば、以下は2つの入力のリスト（単語のリストと整数のリスト）を受け取り、切り詰められた単語のリストを出力するバッチ化された関数です：

```py
import time

def trim_words(words, lens):
    trimmed_words = []
    time.sleep(5)
    for w, l in zip(words, lens):
        trimmed_words.append(w[:int(l)])
    return [trimmed_words]
```

バッチ化された関数を使用する利点は、キューを有効にすると、Gradioサーバーが入力リクエストを自動的に_バッチ_して並列に処理できるため、デモを高速化する可能性があることです。以下がGradioのコードです（`batch=True`と`max_batch_size=16`に注意してください）。

`gr.Interface`クラスを使用する場合：

```python
demo = gr.Interface(
    fn=trim_words, 
    inputs=["textbox", "number"], 
    outputs=["output"],
    batch=True, 
    max_batch_size=16
)

demo.launch()
```

`gr.Blocks`クラスを使用する場合：

```py
import gradio as gr

with gr.Blocks() as demo:
    with gr.Row():
        word = gr.Textbox(label="word")
        leng = gr.Number(label="leng")
        output = gr.Textbox(label="Output")
    with gr.Row():
        run = gr.Button()

    event = run.click(trim_words, [word, leng], output, batch=True, max_batch_size=16)

demo.launch()
```

上記の例では、各リクエストが個別に処理される場合（合計推論時間80秒）ではなく、16リクエストが並列に処理されます（合計推論時間5秒）。多くのHugging Faceの`transformers`および`diffusers`モデルは、Gradioのバッチモードと非常に自然に動作します：以下は、バッチで画像を生成するためにdiffusersを使用する[例のデモ](https://github.com/gradio-app/gradio/blob/main/demo/diffusers_with_batching/run.py)です。
