# フラギング（報告）

`Interface`のデフォルトで表示される「フラグ」ボタンに気づいたかもしれません。デモを使用するユーザーが、エラーや予期しないモデル動作など、興味深い出力を持つ入力を目撃した場合、それをレビュー用にフラグ（報告）できます。`Interface`コンストラクタの`flagging_dir=`引数で提供されたディレクトリ内には、フラグ付き入力を記録するCSVファイルが作成されます。インターフェースにImageやAudioコンポーネントのようなファイルデータが含まれる場合、フラグ付きデータも保存するためにフォルダが作成されます。

例えば、上記の計算機インターフェースでは、以下のフラグ付きディレクトリにフラグ付きデータが保存されます：

```directory
+-- calculator.py
+-- flagged/
|   +-- logs.csv
```

_flagged/logs.csv_

```csv
num1,operation,num2,Output
5,add,7,12
6,subtract,1.5,4.5
```

前述のセピア調インターフェースでは、以下のフラグ付きディレクトリにフラグ付きデータが保存されます：

```directory
+-- sepia.py
+-- flagged/
|   +-- logs.csv
|   +-- im/
|   |   +-- 0.png
|   |   +-- 1.png
|   +-- Output/
|   |   +-- 0.png
|   |   +-- 1.png
```

_flagged/logs.csv_

```csv
im,Output
im/0.png,Output/0.png
im/1.png,Output/1.png
```

ユーザーにフラグの理由を指定させたい場合は、Interfaceの`flagging_options`引数に文字列のリストを渡すことができます。ユーザーはフラグ時に文字列のいずれかを選択する必要があり、それはCSVの追加カラムとして保存されます。
