# レイアウトをラップする

Tags: LAYOUTS

## はじめに

Gradioは[ブロック](https://www.gradio.app/docs/blocks)を提供して、アプリケーションを簡単にレイアウトできます。この機能を使用するには、レイアウトコンポーネントを積み重ねまたはネストして、階層を作成する必要があります。これは小さなプロジェクトでは実装とメンテナンスが難しいわけではありませんが、プロジェクトがより複雑になると、このコンポーネント階層をメンテナンスして再利用するのが難しくなります。

このガイドでは、柔軟性を犠牲にせずに、よりメンテナンス可能で読みやすいアプリケーションを作成する方法をレイアウトクラスをラップする方法を探索します。

## 例

以下のHuggingfaceスペース例から実装を追います：

<gradio-app
space="gradio/wrapping-layouts">
</gradio-app>

## 実装

ラップユーティリティには2つの重要なクラスがあります。1つ目は`LayoutBase`クラス、2つ目は`Application`クラスです。

簡潔にするため、それらの`render`および`attach_event`関数を見てみましょう。完全な実装は[例のコード](https://huggingface.co/spaces/WoWoWoWololo/wrapping-layouts/blob/main/app.py)でご覧いただけます。

では、`LayoutBase`クラスから始めましょう。

### LayoutBaseクラス

1. レンダ関数

    `LayoutBase`クラスでの`render`関数を見てみましょう：

```python
# 他のLayoutBase実装

def render(self) -> None:
    with self.main_layout:
        for renderable in self.renderables:
            renderable.render()

    self.main_layout.render()
```

最初は少し混乱するかもしれませんが、デフォルトの実装を考慮すると簡単に理解できます。
例を見てみましょう：

デフォルトの実装では、以下のことを行っています：

```python
with Row():
    left_textbox = Textbox(value="left_textbox")
    right_textbox = Textbox(value="right_textbox")
```

さて、Textbox変数に注意してください。これらの変数の`render`パラメータはデフォルトでtrueです。そのため、`with`構文を使用してこれらの変数を作成すると、`with`構文の下で`render`関数を呼び出します。

`gradio.blocks.Block`クラスの実装から、render関数がコンストラクタで呼び出されることがわかっています：

```python
class Block:
    # コンストラクタパラメータは簡潔のために省略
    def __init__(self, ...):
        # 他の代入関数

        if render:
            self.render()
```

したがって、私たちの実装は以下のようになります：

```python
# self.main_layout -> Row()
with self.main_layout:
    left_textbox.render()
    right_textbox.render()
```

これは、`with`構文の下でコンポーネントのrender関数を呼び出すことで、実際にはデフォルトの実装をシミュレートしていることを意味します。

では、2つのネストされた`with`を考慮して、外側のものがどのように機能するかを見てみましょう。これには、`Tab`コンポーネントで例を展開しましょう：

```python
with Tab():
    with Row():
        first_textbox = Textbox(value="first_textbox")
        second_textbox = Textbox(value="second_textbox")
```

今回はRowとTabコンポーネントに注意してください。上記でTextbox変数を作成し、`with`構文でRowに追加しました。今度はRowコンポーネントをTabコンポーネントに追加する必要があります。Rowコンポーネントがデフォルトパラメータで作成されていることがわかるので、そのrenderパラメータはtrueです。そのため、render関数はTabコンポーネントの`with`構文の下で実行されます。

この実装を模擬するには、`main_layout`変数の`with`構文の後に`main_layout`変数の`render`関数を呼び出す必要があります。

したがって、実装は以下のようになります：

```python
with tab_main_layout:
    with row_main_layout:
        first_textbox.render()
        second_textbox.render()

    row_main_layout.render()

tab_main_layout.render()
```

デフォルトの実装と私たちの実装は同じですが、render関数を自分自身で使用しています。つまり、少し作業が必要です。

次に、`attach_event`関数を見てみましょう。

2. イベント_attach_関数

    この関数は未実装として残されています。これはクラス固有だからです。つまり、各クラスが独自の`attach_event`関数を実装する必要があります。

```python
    # 他のLayoutBase実装

    def attach_event(self, block_dict: Dict[str, Block]) -> None:
        raise NotImplementedError
```

`Application`クラスの`attach_event`関数での`block_dict`変数を確認してください。

### Applicationクラス

1. レンダ関数

```python
    # 他のApplication実装

    def _render(self):
        with self.app:
            for child in self.children:
                child.render()

        self.app.render()
```

`LayoutBase`クラスの`render`関数の説明から、`child.render`部分を理解できます。

では、下部を見てみましょう。なぜ`app`変数の`render`関数を呼び出すのでしょうか？この関数を呼び出すことは重要です。`gradio.blocks.Blocks`クラスでの実装を見ると、コンポーネントとイベント関数をループコンポーネントに追加していることがわかります。別の言い方をすると、Gradioアプリケーションを作成して構造化しています。

2. イベント_attach_関数

    コンポーネントにイベントをどのように_attach_するかを見てみましょう：

```python
    # 他のApplication実装

    def _attach_event(self):
        block_dict: Dict[str, Block] = {}

        for child in self.children:
            block_dict.update(child.global_children_dict)

        with self.app:
            for child in self.children:
                try:
                    child.attach_event(block_dict=block_dict)
                except NotImplementedError:
                    print(f"{child.name}'s attach_eventは実装されていません")
```

例のコードから`LayoutBase`クラスで`global_children_list`が使用される理由がわかります。これにより、アプリケーション内のすべてのコンポーネントが1つの辞書に収集されるので、コンポーネントは名前付きで他のすべてのコンポーネントにアクセスできます。

`with`構文はここでコンポーネントにイベントを_attach_するために再度使用されます。`gradio.blocks.Blocks`クラスでの`__exit__`関数を見ると、コンポーネントにイベントトリガーを設定するために使用される`attach_load_events`関数を呼び出していることがわかります。そのため、`with`構文を使用して`__exit__`関数をトリガーする必要があります。

もちろん、`with`構文を使用せずに`attach_load_events`を呼び出すことができますが、関数は`Context.root_block`が必要で、これは`__enter__`関数で設定されています。そのため、自分自身で関数を呼び出す Rather `with`構文を使用しました。

## 結論

このガイドでは、以下を見ました：

- レイアウトをどのようにラップできるか
- コンポーネントがどのようにレンダリングされるか
- ラップされたレイアウトクラスでアプリケーションをどのように構造化できるか

このガイドで使用されるクラスはデモンストレーション目的で使用されているため、まだ完全に最適化されていないかモジュール化されていない可能性があります。しかし、それはガイドを much長くしてしまうでしょう！

このガイドがレイアウトクラスに対する別の視点を提供し、ニーズに応じてそれらをどのように使用できるかのアイデアを与えることを願っています。私たちの例の完全な実装は[こちら](https://huggingface.co/spaces/WoWoWoWololo/wrapping-layouts/blob/main/app.py)でご覧ください。
