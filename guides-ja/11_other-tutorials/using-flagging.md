# フラギングの使用

関連スペース: https://huggingface.co/spaces/gradio/calculator-flagging-crowdsourced, https://huggingface.co/spaces/gradio/calculator-flagging-options, https://huggingface.co/spaces/gradio/calculator-flagging-basic
Tags: FLAGGING, DATA

## はじめに

機械学習モデルをデモする際、モデルを試すユーザーからデータを収集したい場合があります。特に、モデルが期待どおりに動作していないデータポイントです。これらの「難しい」データポイントを取得するのは価値があります。なぜなら、それは機械学習モデルを改善し、より信頼性が高く堅牢なものにするのを可能にするからです。

Gradioは、すべての`Interface`に**Flag**ボタンを含めることで、このデータの収集を簡素化します。これにより、ユーザーやテスターは、デモが実行されているマシンにデータを簡単に送信できます。このガイドでは、`gradio.Interface`および`gradio.Blocks`の両方でフラギング機能をどのように使用するかについて詳しく説明します。

## `gradio.Interface`の**Flag**ボタン

Gradioの`Interface`でのフラギングは特に簡単です。デフォルトでは、出力コンポーネントの下に**Flag**と表示されたボタンがあります。モデルをテストしているユーザーが、興味深い出力を入力すると、Flagボタンをクリックして、入力と出力データをデモが実行されているマシンに送信できます。サンプルはデフォルトでCSVログファイルに保存されます。デモに画像、オーディオ、ビデオ、またはその他のタイプのファイルが含まれる場合、これらは並列ディレクトリに個別に保存され、これらのファイルへのパスがCSVファイルに保存されます。

`gradio.Interface`には、フラギングの動作を制御する[4つのパラメータ](https://gradio.app/docs/interface#initialization)があります。これらをより詳しく説明します。

- `flagging_mode`: このパラメータは、`"manual"`（デフォルト）、`"auto"`、または`"never"`のいずれかに設定できます。
  - `manual`: ユーザーはフラグを表示するボタンを確認でき、ボタンがクリックされたときにのみサンプルがフラグされます。
  - `auto`: ユーザーはフラグを表示するボタンを確認できませんが、すべてのサンプルが自動的にフラグされます。
  - `never`: ユーザーはフラグを表示するボタンを確認できず、サンプルはフラグされません。
- `flagging_options`: このパラメータは、`None`（デフォルト）または文字列のリストのいずれかです。
  - `None`の場合、ユーザーは単に**Flag**ボタンをクリックし、追加のオプションは表示されません。
  - 文字列のリストが提供された場合、ユーザーは提供された各文字列に対応する複数のボタンを確認します。例えば、このパラメータの値が`["誤り", "曖昧"]`の場合、**誤りとしてフラグ**と**曖昧としてフラグ**というラベルのボタンが表示されます。これは`flagging_mode`が`"manual"`の場合にのみ適用されます。
  - 選択されたオプションは、入出力と一緒にログに記録されます。
- `flagging_dir`: このパラメータは文字列を受け取ります。
  - フラグされたデータが保存されるディレクトリの名前を表します。
- `flagging_callback`: このパラメータは、`FlaggingCallback`クラスのサブクラスのインスタンスを受け取ります。
  - このパラメータを使用すると、Flagボタンがクリックされたときに実行されるカスタムコードを書くことができます。
  - デフォルトでは、`gr.JSONLogger`のインスタンスに設定されています。

## フラグされたデータはどうなりますか？

`flagging_dir`引数によって提供されるディレクトリ内に、JSONファイルがフラグされたデータをログに記録します。

以下は例です：以下のコードは、その下に埋め込まれた電卓インターフェースを作成します：

```python
import gradio as gr


def calculator(num1, operation, num2):
    if operation == "add":
        return num1 + num2
    elif operation == "subtract":
        return num1 - num2
    elif operation == "multiply":
        return num1 * num2
    elif operation == "divide":
        return num1 / num2


iface = gr.Interface(
    calculator,
    ["number", gr.Radio(["add", "subtract", "multiply", "divide"]), "number"],
    "number",
    flagging_mode="manual"
)

iface.launch()
```

<gradio-app space="gradio/calculator-flagging-basic"></gradio-app>

上のFlagボタンをクリックすると、インターフェースが起動されたディレクトリに、内部にCSVファイルを含む新しいフラグサブフォルダーが含まれます。このCSVファイルには、フラグされたすべてのデータが含まれています。

```directory
+-- flagged/
|   +-- logs.csv
```

_flagged/logs.csv_

```csv
num1,operation,num2,Output,timestamp
5,add,7,12,2022-01-31 11:40:51.093412
6,subtract,1.5,4.5,2022-01-31 03:25:32.023542
```

インターフェースに画像やオーディオコンポーネントのファイルデータが含まれる場合、フラグされたデータを保存するためにフォルダーも作成されます。例えば、`image`入力から`image`出力へのインターフェースは、以下の構造を作成します。

```directory
+-- flagged/
|   +-- logs.csv
|   +-- image/
|   |   +-- 0.png
|   |   +-- 1.png
|   +-- Output/
|   |   +-- 0.png
|   |   +-- 1.png
```

_flagged/logs.csv_

```csv
im,Output timestamp
im/0.png,Output/0.png,2022-02-04 19:49:58.026963
im/1.png,Output/1.png,2022-02-02 10:40:51.093412
```

ユーザーにフラグする理由を提供してほしい場合は、Interfaceの`flagging_options`引数に文字列のリストを渡すことができます。ユーザーはフラグする際にこれらの選択肢の1つを選択する必要があり、オプションはCSVの追加列として保存されます。

電卓の例に戻ると、次のコードは、その下に埋め込まれたインターフェースを作成します。

```python
iface = gr.Interface(
    calculator,
    ["number", gr.Radio(["add", "subtract", "multiply", "divide"]), "number"],
    "number",
    flagging_mode="manual",
    flagging_options=["符号が誤り", "1つ違う", "その他"]
)

iface.launch()
```

<gradio-app space="gradio/calculator-flagging-options"></gradio-app>

ユーザーがFlagボタンをクリックすると、CSVファイルには選択されたオプションを示す列が含まれるようになります。

_flagged/logs.csv_

```csv
num1,operation,num2,Output,flag,timestamp
5,add,7,-12,符号が誤り,2022-02-04 11:40:51.093412
6,subtract,1.5,3.5,1つ違う,2022-02-04 11:42:32.062512
```

## Blocksでのフラギング

`gradio.Blocks`を使用している場合はどうでしょうか？一方、Blocksではさらに多くの柔軟性があります。ボタンがクリックされたときに実行される任意のPythonコードを書き、Built-inイベントを使用して割り当てることができます。

同時に、追加のコードを書くのを避けるために既存の`FlaggingCallback`を使用したい場合もあります。これには2つのステップが必要です：

1. コードのどこかで、初めてフラグデータをフラグする前に、コールバックの`.setup()`を実行する必要があります。
2. フラギングボタンがクリックされた場合、コールバックの`.flag()`メソッドをトリガーし、引数を正しく収集し、典型的な前処理を無効にします。

以下は、デフォルトの`CSVLogger`を使用してデータをフラグできる画像セピアフィルターBlocksデモの例です：

$code_blocks_flag
$demo_blocks_flag

## プライバシー

重要：提出されたデータがいつ保存され、それをどのように使用する予定かを、ユーザーが理解していることを確認してください。これは、`flagging_mode=auto`（デモを介して送信されたすべてのデータがフラグされる）を使用するときに特に重要です。

### これで完了です！楽しんで構築してください :)
