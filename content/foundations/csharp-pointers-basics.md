---
name: ポインタ(unsafeコード)の基礎
category: プログラミング言語
subcategory: C#
masteryBadge: advanced
summary: C#は通常ポインタを表に出さないが、unsafeブロックの中でC++に近いポインタ操作を明示的に許可できる。
operationSteps:
  - label: unsafeを有効にする
    note: プロジェクト設定で Allow unsafe code を許可する
  - label: アドレスを取得する
    note: '& で変数のアドレスを取り、ポインタに入れる'
  - label: ポインタ経由で書き換える
    note: '*p への代入は、元の変数にも反映される'
  - label: fixedで移動を止める
    note: GCによる移動を一時的に禁止してから使う
  - label: 用途を限定する
    note: 性能が極めて重要な箇所や相互運用だけに使う
visual:
  kind: trace
  language: csharp
  question: '*p = 99 と書くと、元の value はどうなる?'
  code: |-
    unsafe
    {
        int value = 42;
        int* p = &value;
        *p = 99;
        Console.WriteLine(value);
        fixed (int* q = &value)
        {
            Console.WriteLine(*q);
        }
    }
  vars:
    - id: value
      label: value
    - id: p
      label: p(int*)
  panes:
    - vars
    - output
  steps:
    - short: unsafe有効化
      line: 1
      set:
        value: '42'
      verdict: unsafe ブロックの中だけでポインタ操作が許可される。既定では無効になっている
    - short: アドレス取得
      line: 4
      set:
        p: '&value'
      verdict: p は value のアドレスを指す。値のコピーではない
    - short: 書き換える
      line: 6
      set:
        value: '99'
      output: '99'
      verdict: ○ *p = 99 で指す先を書き換えるので、value も99になって出力される
    - short: fixedで固定
      line: 7
      output: '99'
      verdict: fixed の間は GC が value を移動しないので、ポインタが無効にならない
    - short: 用途を限定
      line: 10
      verdict: 通常のコードでは使わず、性能が極めて重要な箇所や相互運用に限定する
  summary: ポインタはアドレスを直接扱う例外的な機能。fixed で GC の移動を止めないとダングリングポインタになりうる。
tips:
  - unsafe を有効にする前に、通常の参照や Span 等で済まないか確かめるとよい。
  - ポインタを使う区間は fixed で囲み、GC に移動されない状態でだけ触るとよい。
  - unsafe ブロックは小さく保ち、なぜ必要かをコメントに残すと後の読み手が判断しやすい。
---

## 概要

C#は通常、[ガベージコレクション](/foundations/java-garbage-collection-basics)によって管理される参照でメモリを扱い、生のポインタを表に出さない設計になっている。しかし`unsafe`キーワードで囲んだブロックの中では、C++に近い、メモリアドレスを直接扱うポインタ操作が許可される。パフォーマンスが極めて重要な処理や、ネイティブライブラリとの相互運用で使われる。

## つまずきやすい点

- `unsafe`ブロックを使うには、プロジェクト設定で「Allow unsafe code」を明示的に有効にする必要がある。デフォルトでは無効になっており、これは「通常はポインタを使わせない」というC#の設計意図の表れ
- ポインタが指すメモリが、ガベージコレクションによって移動・解放されてしまうと、そのポインタは無効な領域を指す「ダングリングポインタ」になる。`fixed`キーワードでガベージコレクタによる移動を一時的に禁止する必要がある
- [C++のスマートポインタ](/foundations/cpp-smart-pointers)や[Goのポインタ](/foundations/go-pointers-basics)と異なり、C#のポインタはあくまで「例外的な機能」であり、通常のアプリケーションコードでは使用が推奨されない。パフォーマンスが本当にクリティカルな箇所に限定して使うべき機能

## 実装例(コード)

```csharp
unsafe
{
    int value = 42;
    int* p = &value;      // アドレスを取得
    *p = 99;               // ポインタ経由で値を書き換える
    Console.WriteLine(value); // 99 (元の変数にも反映される)
}
```
