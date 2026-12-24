# 他のプログラミング言語でGradioを使用

コア`gradio`ライブラリはPythonライブラリです。しかし、Pythonが外部プロセスとインターフェースする能力のおかげで、他の言語で書かれたプログラム周りにUIを作成することもできます。Pythonの`subprocess`モジュールを使用することで、C++、Rust、または virtually あらゆる他の言語で書かれたプログラムを呼び出すことができ、`gradio`を非Pythonアプリケーションのための柔軟なUIレイヤーにすることができます。

この投稿では、Pythonの`subprocess`モジュールを使用してこれらの言語で書かれたコードを呼び出すことで、`gradio`をC++とRustと統合する方法を説明します。また、[reticulate](https://rstudio.github.io/reticulate/)Rパッケージのおかげでさらに簡単に、RとGradioを使用する方法についても説明します。このパッケージにより、RでPythonモジュールをインストールしてインポートすることが可能になります。

## C++とのGradioの使用

C++プログラムをGradioアプリに統合するシンプルな例から始めましょう。以下のような2つの数値を加算するC++プログラムがあると仮定します：

```cpp
// add.cpp
#include <iostream>

int main() {
    double a, b;
    std::cin >> a >> b;
    std::cout << a + b << std::endl;
    return 0;
}
```

このプログラムは標準入力から2つの数値を読み取り、加算して結果を出力します。

Pythonの`subprocess`モジュールを使用して、このC++プログラム周りにGradioインターフェースを構築できます。対応するPythonコードは以下の通りです：

```python
import gradio as gr
import subprocess

def add_numbers(a, b):
    process = subprocess.Popen(
        ['./add'], 
        stdin=subprocess.PIPE, 
        stdout=subprocess.PIPE, 
        stderr=subprocess.PIPE
    )
    output, error = process.communicate(input=f"{a} {b}\n".encode())
    
    if error:
        return f"エラー: {error.decode()}"
    return float(output.decode().strip())

demo = gr.Interface(
    fn=add_numbers, 
    inputs=[gr.Number(label="数値1"), gr.Number(label="数値2")], 
    outputs=gr.Textbox(label="結果")
)

demo.launch()
```

ここでは、`subprocess.Popen`を使用してコンパイルされたC++プログラム（`add`）を実行し、入力値を渡し、出力をキャプチャします。C++プログラムは以下でコンパイルできます：

```bash
g++ -o add add.cpp
```

この例は、`subprocess`を使用してC++をPythonから呼び出し、その周りにGradioインターフェースを構築するのがいかに簡単かを示しています。

## RustとのGradioの使用

次に、別の例に移りましょう：イメージにセピアフィルターを適用するためにRustプログラムを呼び出します。Rustコードは以下のようなものになるかもしれません：

```rust
// sepia.rs
extern crate image;

use image::{GenericImageView, ImageBuffer, Rgba};

fn sepia_filter(input: &str, output: &str) {
    let img = image::open(input).unwrap();
    let (width, height) = img.dimensions();
    let mut img_buf = ImageBuffer::new(width, height);

    for (x, y, pixel) in img.pixels() {
        let (r, g, b, a) = (pixel[0] as f32, pixel[1] as f32, pixel[2] as f32, pixel[3]);
        let tr = (0.393 * r + 0.769 * g + 0.189 * b).min(255.0);
        let tg = (0.349 * r + 0.686 * g + 0.168 * b).min(255.0);
        let tb = (0.272 * r + 0.534 * g + 0.131 * b).min(255.0);
        img_buf.put_pixel(x, y, Rgba([tr as u8, tg as u8, tb as u8, a]));
    }

    img_buf.save(output).unwrap();
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    if args.len() != 3 {
        eprintln!("使用方法: sepia <入力ファイル> <出力ファイル>");
        return;
    }
    sepia_filter(&args[1], &args[2]);
}
```

このRustプログラムはイメージにセピアフィルターを適用します。2つのコマンドライン引数を受け取ります：入力イメージパスと出力イメージパス。以下を使用してこのプログラムをコンパイルできます：

```bash
cargo build --release
```

次に、このRustプログラムをPythonから呼び出し、Gradioを使用してインターフェースを構築できます：

```python
import gradio as gr
import subprocess

def apply_sepia(input_path):
    output_path = "output.png"
    
    process = subprocess.Popen(
        ['./target/release/sepia', input_path, output_path], 
        stdout=subprocess.PIPE, 
        stderr=subprocess.PIPE
    )
    process.wait()
    
    return output_path

demo = gr.Interface(
    fn=apply_sepia, 
    inputs=gr.Image(type="filepath", label="入力イメージ"), 
    outputs=gr.Image(label="セピアイメージ")
)

demo.launch()
```

ここでは、ユーザーがイメージをアップロードして送信をクリックすると、GradioはRustバイナリ（`sepia`）を呼び出してイメージを処理し、セピアフィルターの出力をGradioに戻します。

このセットアップは、Rustで書かれたパフォーマンスが重要なまたは専門的なコードをGradioインターフェースに統合する方法を示しています。

## RでのGradioの使用（`reticulate`経由）

`reticulate`パッケージのおかげで、RとのGradioの統合は特に簡単です。このパッケージにより、Rで直接Pythonコードを実行できます。RでGradioを使用する例を見てみましょう。

**インストール**

まず、Rで`reticulate`パッケージをインストールする必要があります：

```r
install.packages("reticulate")
```

インストールされると、パッケージを使用してRスクリプト内で直接Gradioを実行できます。

```r
library(reticulate)

py_install("gradio", pip = TRUE)

gr <- import("gradio") # gradio as grとしてインポート
```

**Gradioアプリケーションの構築**

gradioがインストールされ、インポートされると、gradioのアプリ構築メソッドにアクセスできるようになります。挨拶を返すR関数のシンプルなアプリを構築しましょう。

```r
greeting <- \(name) paste("Hello", name)

app <- gr$Interface(
  fn = greeting,
  inputs = gr$Text(label = "名前"),
  outputs = gr$Text(label = "挨拶"),
  title = "こんにちは！&#128515; &#128075;"
)

app$launch(server_name = "localhost", 
           server_port = as.integer(3000))
```

このセクションの貢献は[@IfeanyiIdiaye](https://github.com/Ifeanyi55)です。Rで機械学習アプリケーションを構築するためにGradio Blocksを使用することを含む、[こちら](https://github.com/Ifeanyi55/Gradio-in-R/tree/main/Code)でより多くの例を見ることができます。
