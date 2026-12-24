# ストリーミング出力

場合によっては、一度に単一の出力を表示するのではなく、出力のシーケンスをストリーミングしたい場合があります。例えば、画像生成モデルを持っていて、最終画像に至るまでの各ステップで生成された画像を表示したい場合。または、すべての応答を一度に返すのではなく、1トークンずつ応答をストリーミングするチャットボットを持っている場合。

そのような場合、通常の関数の代わりに**ジェネレータ**関数をGradioに提供できます。Pythonでジェネレータを作成するのは非常に簡単です：単一の`return`値の代わりに、関数は`yield`を使って値の系列を返します。通常、`yield`文は何らかのループ内に置かれます。以下はある数値までカウントアップするジェネレータの例です：

```python
def my_generator(x):
    for i in range(x):
        yield i
```

ジェネレータは、通常の関数と同様にGradioに提供します。例えば、以下は`gr.Interface`クラスを使用して画像を出力する前に数ステップのノイズを生成する（疑似）画像生成モデルです：

$code_fake_diffusion
$demo_fake_diffusion

反復子内で`time.sleep(1)`を追加して、ステップ間に人工的な遅延を作成していることに注目してください。これにより、反復子のステップを観察できるようになります（実際の画像生成モデルでは、これは必要ないでしょう）。

同様に、Gradioはストリーミング入力も処理できます。例えば、ユーザーがテキストボックスで文字を入力するたびに再実行される画像生成モデルなど。これは[リアクティブインターフェース](/guides/reactive-interfaces)のガイドでより詳細にカバーされています。

## メディアのストリーミング

Gradioは、オーディオとビデオをジェネレータ関数から直接ストリーミングできます。
これにより、ユーザーは関数によって`yield`されたほぼすぐにオーディオを聞いたり、ビデオを見たりできます。
必要なことは：

1. `gr.Audio`または`gr.Video`出力コンポーネントで`streaming=True`を設定する。
2. 次のオーディオまたはビデオの「チャンク」をyieldするPythonジェネレータを作成する。
3. `autoplay=True`を設定して、メディアが自動的に再生を開始するようにする。

オーディオの場合、次の「チャンク」は`.mp3`または`.wav`ファイル、またはオーディオの`bytes`シーケンスのいずれかです。
ビデオの場合、次の「チャンク」は`.mp4`ファイルまたは`.ts`拡張子を持つ`h.264`コーデックのファイルのいずれかです。
スムーズな再生のため、チャンクの長さを一貫して1秒以上にしてください。

これらのポイントを説明するシンプルな例で終わります。

### オーディオのストリーミング

```python
import gradio as gr
from time import sleep

def keep_repeating(audio_file):
    for _ in range(10):
        sleep(0.5)
        yield audio_file

gr.Interface(keep_repeating,
             gr.Audio(sources=["microphone"], type="filepath"),
             gr.Audio(streaming=True, autoplay=True)
).launch()
```

### ビデオのストリーミング

```python
import gradio as gr
from time import sleep

def keep_repeating(video_file):
    for _ in range(10):
        sleep(0.5)
        yield video_file

gr.Interface(keep_repeating,
             gr.Video(sources=["webcam"], format="mp4"),
             gr.Video(streaming=True, autoplay=True)
).launch()
```

## エンドツーエンドの例

メディアのストリーミングのエンドツーエンドの例については、ビデオからのオブジェクト検出の[ガイド](/main/guides/object-detection-from-video)または[transformers](https://huggingface.co/docs/transformers/index)を用いたAI生成オーディオのストリーミング[ガイド](/main/guides/streaming-ai-generated-audio)をご覧ください。
