# 関数結果のキャッシュ

ML推論はしばしば高コストです：画像編集、動画分類、音声文字起こしはそれぞれ数秒、数分、またはそれ以上かかる場合があります。ユーザーが同じ入力を二度送信した場合、モデルを再実行する理由はありません。Gradioは2つのキャッシュメカニズムを提供します：`@gr.cache`による自動の完全一致キャッシュと、関数内で手動のキャッシュ制御を行う`gr.Cache()`です。

## `@gr.cache`による自動キャッシュ

`@gr.cache`を任意の関数に追加して、結果を自動的にキャッシュします。このデコーレーターは入力内容をハッシュ化します。同じピクセル値を持つ2つの異なるnumpy配列は、同じキャッシュヒットを生成します。キャッシュヒットは、Gradioキューを完全にバイパスします。

```python
import gradio as gr

@gr.cache
def classify(image):
    return model.predict(image)
```

### ジェネレーター

ジェネレーター関数の場合、`@gr.cache`は**yieldされたすべての値**をキャッシュし、ヒット時に再生します。これは、ストリーミングメディア（`streaming=True`の`gr.Audio`または`gr.Video`）で特に重要です。各yieldは出力のチャンクです：

```python
@gr.cache
def stream_response(prompt):
    response = ""
    for token in model.generate(prompt):
        response += token
        yield response
```

### 非同期

非同期関数と非同期ジェネレーターは同じ方法で動作します：

```python
@gr.cache
async def transcribe(audio):
    return await model.transcribe(audio)
```

### パラメータ

`@gr.cache()`の動作は、いくつかのパラメータでカスタマイズできます。特に`key`が重要です：

```python
@gr.cache(
    key=lambda kw: kw["prompt"],  # プロンプトのみに基づいてキャッシュし、温度を無視
    max_size=256,                  # 最大エントリ数（LRUEviction）、デフォルトは128
    max_memory="512mb",            # Eviction前の最大メモリ
    per_session=True,              # 各ユーザーセッションでキャッシュを分離
)
def generate(prompt, temperature=0.7):
    return llm(prompt, temperature=temperature)
```

- **`key`** — kwargディクショナリを受け取り、ハッシュ化するものを返す関数。温度やシードなどのパラメータを無視する場合に役立ちます。
- **`max_size`** — 最大エントリ数。満杯になるとLRU Evictionを行います。デフォルトは128。無制限にするには0に設定します。
- **`max_memory`** — 最大メモリ使用量。`"512mb"`、`"2gb"`、または生のバイト数のような文字列を受け取ります。超えるとLRU Evictionを行います。
- **`per_session`** — `True`の場合、各ユーザーセッションに隔離されたキャッシュ名前空間が提供されます。1人のユーザーのキャッシュ結果が他のユーザーに提供されるのを防ぎ、クライアントが切断した際にそのセッションのエントリをクリアします。また、`max_size`と`max_memory`はすべてのセッションにわたる共有キャッシュストアに適用されます。

`fn.cache`を介してキャッシュをプログラムでアクセスできます：

```python
generate.cache.clear()
print(len(generate.cache))
```

キューされたイベントが`@gr.cache`から提供される場合、Gradioは関連する出力コンポーネントに一時的に表示される小さな`from cache`タイミングバッジを表示します。

### 中間ヘルパー呼び出しのキャッシュ

`gr.cache()`を呼び出し可能なものに適用して、より大きなGradioコールバック内の中間ステップをキャッシュすることもできます：

```python
def embed(text):
    return embedding_model(text)

def predict(text):
    embedding = gr.cache(embed, per_session=True)(text)
    return rerank(embedding)
```

これは、関数の一部のみが決定論的または再利用可能である場合に特に役立ちます。ランタイムの`gr.cache(fn)(...)`は、そのヘルパーへの繰り返し呼び出しに同じキャッシュストアを使用し、リクエスト中にヒットが再利用されると（以下を参照）、`gr.Cache()`と同じ`used cache`バッジを表示します。

`gr.cache()`は呼び出し可能なものをラップする必要があります。誤って`gr.cache(fn(...))`と記述した場合、Gradioはエラーを発生させ、代わりに`gr.cache(fn)(...)`を使用するように通知します。

## `gr.Cache()`による手動キャッシュ制御

何をいつキャッシュするかを完全に制御するには、`gr.Cache()`を注入可能なパラメータ（`gr.Progress`など）として使用します。Gradioは、すべての呼び出しに同じインスタンスを注入し、スレッドセーフな`get`/`set`インターフェースを提供します：

```python
def my_function(prompt, c=gr.Cache()):
    hit = c.get(prompt)
    if hit is not None:
        return hit["result"]
    result = expensive_computation(prompt)
    c.set(prompt, result=result)
    return result
```

キューされた関数が`c.get(...)`から成功したヒットを取得した場合、GradioはUIにタイミングバッジを表示します。このバッジは`from cache`ではなく`used cache`と表示されます。これは、リクエストはstill実行されましたが、その作業の一部が`gr.Cache()`から再利用されたためです。

最小限の例は、[`gr.Cache()`手動キャッシュデモ](https://github.com/gradio-app/gradio/blob/main/demo/cache_manual_demo/run.py)で利用可能です。

### プレーンディクショナリではなく`gr.Cache()`を使用する理由

- **スレッドセーフ** — 同時リクエスト用の組み込みロック
- **LRU Eviction** + **メモリ制限** — 制限されたメモリ使用量（`max_size`、`max_memory`）
- **セッションごとの分離** — `gr.Cache(per_session=True)`は、ユーザーセッション別にキャッシュをパーティション化し、ユーザー間でデータリークを防ぎ、クライアントが切断した際にそのセッションのエントリをクリアします。また、すべてのセッションの結合されたキャッシュエントリ全体に`max_size`と`max_memory`を適用し続けます
- **コンテンツ認識キー** — numpy配列、PIL画像、DataFramesはすべてキャッシュキーとして機能します

### KVキャッシュの例

関数の出力だけでなく、任意の中間状態をキャッシュできます。以下は、プレフィックスの再利用のためにトランスフォーマーのKV状態をキャッシュする方法です：

```python
def generate(prompt, c=gr.Cache(per_session=True)):
    best_key = None
    best_len = 0
    for cached_key in c.keys():
        if prompt.startswith(cached_key) and len(cached_key) > best_len:
            best_key = cached_key
            best_len = len(cached_key)

    if best_key:
        past_kv = c.get(best_key)["kv"]
        output = model.generate(prompt, past_key_values=past_kv)
    else:
        output = model.generate(prompt)

    c.set(prompt, kv=model.past_key_values)
    return output.text
```

完全な実行可能なバージョンについては、[`gr.Cache()` KVキャッシュデモ](https://github.com/gradio-app/gradio/blob/main/demo/cache_kv_demo/run.py)をご覧ください。

## キャッシュの使用時

`@gr.cache`は、同じ入力によって常に同じ出力が生成される**決定論的**関数に最も役立ちます：画像分類、音声文字起こし、埋め込み計算、構造化データ抽出。

テキスト生成や画像生成など、**非決定論的**関数にはあまり役立ちません。これらの関数では、ユーザーは同じ入力でも異なる出力を望む場合があります。そのような場合、`gr.Cache()`を手動で制御すると、出力全体をキャッシュせずに中間状態（KVキャッシュなど）をキャッシュできるため、より適切かもしれません。

## 次のステップ

これらの完全な例を見て、キャッシュ付きの独自のGradioアプリを構築してください！

- [`@gr.cache()`関数タイプデモ](https://github.com/gradio-app/gradio/blob/main/demo/cache_demo/run.py) - 同期、非同期、ジェネレーター、非同期ジェネレーターのキャッシュ
- [`gr.Cache()`手動キャッシュデモ](https://github.com/gradio-app/gradio/blob/main/demo/cache_manual_demo/run.py) - 正規化された手動キャッシュキーと明示的な`get`/`set`
- [`gr.Cache()` KVキャッシュデモ](https://github.com/gradio-app/gradio/blob/main/demo/cache_kv_demo/run.py) - キャッシュされたKV状態によるトランスフォーマープレフィックスの再利用
