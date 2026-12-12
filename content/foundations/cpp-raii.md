---
name: RAII(リソース確保は初期化)
category: プログラミング言語
subcategory: C++
masteryBadge: review
summary: オブジェクトの生存期間にリソース管理を結びつけるC++の中核イディオム。スマートポインタの基盤でもある。
operationSteps:
  - label: "オブジェクトを作る"
    note: "コンストラクタで、リソース(メモリ・ファイルなど)を確保する"
  - label: "スコープの中で使う"
    note: "オブジェクトが有効なあいだ、リソースを使える"
  - label: "スコープを抜ける"
    note: "関数の終わりや例外で、スコープを抜ける"
  - label: "デストラクタが自動で呼ばれる"
    note: "リソースが、自動で解放される"
  - label: "解放し忘れがなくなる"
    note: "例外が起きても、確実に解放される"
visual:
  kind: trace
  language: cpp
  question: 例外が飛んだとき、開いたファイルはどうなる?
  code: |-
    #include <cstdio>
    #include <stdexcept>

    class FileHandle {
    public:
        explicit FileHandle(const char* path)
            : file_(std::fopen(path, "r")) {
            if (!file_) throw std::runtime_error("open failed");
        }
        ~FileHandle() { if (file_) std::fclose(file_); }
    private:
        std::FILE* file_;
    };

    void readSomething() {
        FileHandle handle("data.txt");
        // 処理中に例外が飛んでもよい
    }  // ここで自動解放
  vars:
    - id: file
      label: handle.file_
    - id: state
      label: ファイル
  panes:
    - vars
    - stack
  steps:
    - short: 作る
      line: 16
      set:
        file: 開いたFILE*
        state: 開いている
      stack:
        - fn: readSomething
        - fn: main
      verdict: コンストラクタがfopenでファイルを開く(成功時)。失敗したら例外を投げ、オブジェクト自体を作らないのが定石
    - short: 使う
      line: 17
      verdict: スコープの中ではhandleが有効で、ファイルを使える
    - short: 抜ける
      line: 18
      stack:
        - fn: readSomething
          note: 終了・例外どちらでも
      verdict: 関数の終わりでも例外でも、スコープを抜ける道は同じ
    - short: 自動解放
      line: 10
      set:
        file: 閉じた
        state: 解放済み
      stack:
        - fn: ~FileHandle
          note: fcloseを実行
        - fn: main
      verdict: デストラクタが自動で呼ばれ、fcloseで確実に閉じる
    - short: 忘れない
      line: 18
      stack:
        - fn: main
      verdict: ○ 解放を書き忘れる場所がない。unique_ptrも同じ仕組みのメモリ版
  summary: 確保はコンストラクタ、解放はデストラクタに結び付ける。スコープを抜ければ例外時でも自動で解放される。
tips:
  - リソースを持つクラスはコピーを禁止するか所有権を決め、二重解放を防ぐとよい
  - デストラクタから例外を投げないよう、後始末は失敗しても止まらない書き方にするとよい
  - メモリ管理はnew/deleteを書かず、unique_ptr等のRAII型に任せるとよい
---

## 概要

RAII(Resource Acquisition Is Initialization)は、メモリ・ファイルハンドル・ロックなどのリソース確保をオブジェクトの構築(コンストラクタ)に、解放を破棄(デストラクタ)に結びつける設計イディオム。スコープを抜ける際にデストラクタが自動的に呼ばれることを利用し、例外が発生した場合でも確実にリソースを解放できる。

## 基礎文法

```cpp
#include <cstdio>
#include <stdexcept>

class FileHandle {
public:
    explicit FileHandle(const char* path) : file_(std::fopen(path, "r")) {
        if (!file_) throw std::runtime_error("open failed"); // 失敗時はオブジェクトを作らない
    }
    ~FileHandle() { if (file_) std::fclose(file_); }
private:
    std::FILE* file_;
};

void readSomething() {
    FileHandle handle("data.txt"); // ここで確保
    // ... 処理中に例外が飛んでも handle のデストラクタは必ず呼ばれる
} // スコープを抜けると自動的に解放
```

## つまずきやすい点

- コピーコンストラクタ/コピー代入演算子を適切に定義(または禁止)しないと、同じリソースを2つのオブジェクトが「所有」してしまい二重解放が起きる
- `std::unique_ptr`/`std::shared_ptr`はRAIIをメモリ管理に適用した標準ライブラリの実装であり、生ポインタの`new`/`delete`を素で書く必要はほとんどない
- デストラクタから例外を投げてはならない(スタック巻き戻し中に別の例外が飛ぶとプログラムが即座に終了する)

## 実装例(コード)

```cpp
#include <memory>

void useResource() {
    std::unique_ptr<Widget> widget = std::make_unique<Widget>();
    widget->doSomething();
} // widgetのデストラクタが自動的に呼ばれ、Widgetのメモリが解放される
```
