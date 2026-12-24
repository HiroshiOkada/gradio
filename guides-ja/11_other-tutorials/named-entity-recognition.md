# ネームドエンティティ認識

関連スペース: https://huggingface.co/spaces/rajistics/biobert_ner_demo, https://huggingface.co/spaces/abidlabs/ner, https://huggingface.co/spaces/rajistics/Financial_Analyst_AI
Tags: NER, TEXT, HIGHLIGHT

## はじめに

ネームドエンティティ認識（NER）、またはトークン分類、テキストタグ付けとも呼ばれます。これは、文を受け取り、すべての単語（または「トークン」）を人名や地名、または異なる品詞などの異なるカテゴリに分類するタスクです。

例えば、以下の文が与えられた場合：

> シカゴにはパキスタン料理のレストランがありますか？

ネームドエンティティ認識アルゴリズムは以下を識別するかもしれません：

- 「シカゴ」を**場所**として
- 「パキスタン」を**民族**として

など。

`gradio`（具体的には`HighlightedText`コンポーネント）を使用すると、NERモデルのウェブデモを簡単に構築し、チームの他の人と共有できます。

以下は構築できるデモの例です：

$demo_ner_pipeline

このチュートリアルでは、事前学習済みNERモデルを取得し、Gradioインターフェースでデプロイする方法を示します。`HighlightedText`コンポーネントの2つの異なる使用方法を示します -- あなたのNERモデルに応じて、これらの2つの方法のいずれを学ぶのが簡単かもしれません！

### 前提条件

`gradio`Pythonパッケージが既に[インストール](/getting_started)されていることを確認してください。また、事前学習済みネームドエンティティ認識モデルも必要です。自分自身のものを使用できますが、このチュートリアルでは`transformers`ライブラリからのものを使用します。

### アプローチ1：エンティティ辞書のリスト

多くのネームドエンティティ認識モデルは、辞書のリストを出力します。各辞書は、_エンティティ_、"start"インデックス、および"end"インデックスで構成されます。これは、例えば`transformers`ライブラリのNERモデルが動作する方法です：

```py
from transformers import pipeline
ner_pipeline = pipeline("ner")
ner_pipeline("Does Chicago have any Pakistani restaurants")
```

出力：

```bash
[{'entity': 'I-LOC',
  'score': 0.9988978,
  'index': 2,
  'word': 'Chicago',
  'start': 5,
  'end': 12},
 {'entity': 'I-MISC',
  'score': 0.9958592,
  'index': 5,
  'word': 'Pakistani',
  'start': 22,
  'end': 31}]
```

このようなモデルがある場合、Gradioの`HighlightedText`コンポーネントに接続するのは非常に簡単です。必要なことは、この**エンティティのリスト**を**元のテキスト**とともに辞書としてモデルに渡すことです。キーはそれぞれ`"entities"`と`"text"`です。

完全な例を以下に示します：

$code_ner_pipeline
$demo_ner_pipeline

### アプローチ2：タプルのリスト

`HighlightedText`コンポーネントにデータを渡す別の方法は、タプルのリストです。各タプルの最初の要素は、特定のエンティティに分類される単語または単語のリストです。2番目の要素はエンティティラベルです（ラベルを付けたくない場合は`None`）。`HighlightedText`コンポーネントは、単語とラベルを自動的に連結してエンティティを表示します。

場合によっては、この方が1つ目のアプローチよりも簡単かもしれません。以下は、Spacyの品詞タグガーを使用してこのアプローチを示すデモです：

$code_text_analysis
$demo_text_analysis

---

これで完了です！これだけです -- NERモデルのウェブベースGUIを構築するために知る必要があるすべてです。

面白いヒント：`launch()`で`share=True`を設定するだけで、NERデモを他の人とすぐに共有できます！
