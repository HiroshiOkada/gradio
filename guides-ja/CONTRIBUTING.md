# ガイドへの貢献

Gradioの教師を支援したいですか？ガイドへの貢献を検討してください！🤗

 broadly に、ガイドには2つのタイプがあります：

- **ユースケース**: Gradioを使用して特定のタイプの機械学習デモやアプリを構築するためのステップバイステップをカバーするガイド。例：[_チャットボットの作成_](https://github.com/gradio-app/gradio/blob/master/guides/creating_a_chatbot.md)
- **機能説明**: Gradioの特定の機能を詳細に説明するガイド。例：[_フラギングの使用_](https://github.com/gradio-app/gradio/blob/master/guides/using_flagging.md)

どちらタイプのガイドでも提出してください！（アイデアをお探しですか？特定のトピックについてのガイドをユーザーが求めている開いている[issues](https://github.com/gradio-app/gradio/issues?q=is%3Aopen+is%3Aissue+label%3Aguides)もあるかもしれません）

## ガイドの構造

前述の例でお分かりのように、ガイドは標準的なmarkdown文書です。通常、以下を含みます：

- トピックを説明する導入セクションで始まる
- 記事をナビゲートしやすくするための見出しを含む
- 追従してガイドを実装しやすい実際のコードスニペットを含む
- よりインタラクティブにし、議論されているトピックの即座のデモを提供するために、埋め込みGradioデモを含む。これらのGradioデモは[Hugging Face Spaces](https://huggingface.co/spaces)でホストされ、標準の\<iframe\>タグを使用して埋め込まれています。

## ガイドへの貢献方法

1. この`gradio`リポジトリをクローンまたはフォークする
2. `/guides`フォルダに説明的なタイトルを持つ新しいmarkdown文書を追加する
3. 標準markdownでガイドを記述！役立つ wherever Gradioデモを埋め込む
4. markdown文書の上部に`related_spaces`のリストを追加する（方法については、前述のリンクガイドを参照）
5. markdown文書の上部に3つの`tags`を追加し、ユーザーがガイドを見つけやすくする（再度、前述のリンクガイドを参照）
6. ガイドのレビューを受けてもらうためにPRを開く

これだけです！あなたのガイドを読むのを楽しみにしています！🥳
