---
name: usingとIDisposableの基礎
category: プログラミング言語
subcategory: C#
summary: ファイルや接続などのリソースを、usingブロックを抜ける時点でDisposeにより確実に解放する仕組み。
operationSteps:
  - label: "usingでリソースを取得する"
    note: "IDisposableを実装したResを、usingで受ける"
  - label: "入れ子でもう1つ取得する"
    note: "Aの内側で、Bを取得する"
  - label: "ブロックの中で使う"
    note: "使用中は、両方のリソースが生きている"
  - label: "抜けると逆順にDisposeされる"
    note: "取得と逆の順、B→Aで解放される"
  - label: "例外でもDisposeされる"
    note: "usingはfinally相当の保証を持つ"
visual:
  kind: trace
  language: csharp
  question: "usingを入れ子にしたとき、Disposeはどの順で呼ばれる?"
  code: |-
    using (var a = new Res("A"))
    using (var b = new Res("B")) {
        Console.WriteLine("使用中");
    }
    Console.WriteLine("終了");
    class Res : IDisposable {
        private readonly string name;
        public Res(string name) => this.name = name;
        public void Dispose() => Console.WriteLine($"{name}を解放");
    }
  vars:
    - { id: a, label: "a" }
    - { id: b, label: "b" }
  panes: [vars, output]
  steps:
    - short: "取得A"
      line: 1
      set: { a: "取得済み" }
      verdict: "Res(\"A\")を取得し、usingが解放の責任を持つ"
    - short: "取得B"
      line: 2
      set: { b: "取得済み" }
      verdict: "内側でRes(\"B\")も取得する。どちらも生きている"
    - short: "使用中"
      line: 3
      output: "使用中"
      verdict: "ブロックの中では両方のリソースを使える"
    - short: "逆順に解放"
      line: 4
      set: { a: "解放済み", b: "解放済み" }
      output: "Bを解放\nAを解放"
      verdict: "○ ブロックを抜けると、取得と逆順にB→AのDisposeが呼ばれる"
    - short: "例外でも保証"
      line: 5
      output: "終了"
      verdict: "usingはfinally相当なので、途中で例外やreturnがあってもDisposeは呼ばれる"
  summary: "usingは、スコープを抜ける時点でのDisposeを保証する。解放は取得と逆順になる。"
tips:
  - "ファイルや接続などIDisposableなものは、取得したらすぐusingで受ける形にするとよい。"
  - "Dispose後にオブジェクトを使わないよう、usingの範囲を必要な最小限に絞るとよい。"
  - "非同期に解放する型にはIAsyncDisposableとawait usingが用意されていることを知っておくとよい。"
---

## 概要

ファイル、ネットワーク接続、データベース接続のようなリソースは、使い終わったら明示的に閉じる必要がある。`IDisposable`インターフェースの`Dispose()`がその解放処理で、`using`文は「ブロックを抜けるときに必ず`Dispose()`を呼ぶ」ことを保証する。ガベージコレクションはメモリを回収する仕組みであり、ファイルハンドルのような外部リソースをいつ解放するかは保証しないため、この区別が重要になる。

## 基礎文法

```csharp
using (var a = new Res("A"))
using (var b = new Res("B"))
{
    Console.WriteLine("使用中");
}
Console.WriteLine("終了");
// 出力: 使用中 / Bを解放 / Aを解放 / 終了

class Res : IDisposable
{
    private readonly string name;
    public Res(string name) => this.name = name;
    public void Dispose() => Console.WriteLine($"{name}を解放");
}
```

- `using var a = new Res("A");`という宣言形式では、現在のスコープの終わりで`Dispose()`が呼ばれる
- 入れ子の`using`では、解放は取得と逆順(内側から)に行われる。後から取得したものが先に片付くため、依存関係のあるリソースでも安全な順序になる
- `using`は内部的には`try-finally`相当で、例外や`return`でブロックを抜けても`Dispose()`が呼ばれる

## つまずきやすい点

- `Dispose()`はGCが自動で呼ぶものではない。`using`も明示的な`Dispose()`呼び出しも無ければ、解放はファイナライザ任せになるか、そもそも行われない
- `Dispose()`済みのオブジェクトを使い続けると、型によっては`ObjectDisposedException`になる。`using`の範囲を必要な最小限に絞ると、この事故を避けやすい
- 非同期に解放する型には`IAsyncDisposable`と`await using`がある。`IAsyncDisposable`だけを実装する型は通常の`using`では受けられず(コンパイルエラー)、`await using`が必要。両方を実装する型を通常の`using`で受けると、解放は同期的な`Dispose()`で行われる

## 実装例(コード)

```csharp
using (var a = new Res("A"))
using (var b = new Res("B"))
{
    Console.WriteLine("使用中");
}
Console.WriteLine("終了");

class Res : IDisposable
{
    private readonly string name;
    public Res(string name) => this.name = name;
    public void Dispose() => Console.WriteLine($"{name}を解放");
}
```

## まとめ

`using`はスコープを抜ける時点での`Dispose()`を保証し、入れ子では取得と逆順に解放される。GCのメモリ回収とは別物であり、外部リソースは取得と同時に`using`で受けるのが基本形。
