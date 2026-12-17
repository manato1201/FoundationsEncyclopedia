---
name: 例外処理(try-catch-finally)の基礎
category: プログラミング言語
subcategory: C#
summary: 失敗を例外として投げ、catchで型ごとに受け止め、finallyで原則として後片付けを実行する仕組み。
operationSteps:
  - label: "例外が投げられる"
    note: "int.Parse(\"abc\")がFormatExceptionを投げる"
  - label: "catchで型ごとに受ける"
    note: "型が合うcatch節へ、処理が飛ぶ"
  - label: "finallyで後片付けする"
    note: "成功でも例外でも、後片付けが走る"
  - label: "処理は続行できる"
    note: "受け止めたあとは、tryの外の続きが実行される"
  - label: "再throwはthrow;を使う"
    note: "元のスタックトレースを保ったまま投げ直せる"
visual:
  kind: trace
  language: csharp
  question: "int.Parse(\"abc\")が失敗したとき、処理はどこへ飛んで何が出力される?"
  code: |-
    try {
        int x = int.Parse("abc");
        Console.WriteLine(x);
    } catch (FormatException) {
        Console.WriteLine("形式エラー");
    } finally {
        Console.WriteLine("後片付け");
    }
    Console.WriteLine("続行");
  vars:
    - { id: state, label: "処理の状態" }
  panes: [vars, output]
  steps:
    - short: "例外発生"
      line: 2
      set: { state: "FormatExceptionが発生" }
      verdict: "\"abc\"は数値に変換できず、FormatExceptionが投げられる。3行目は実行されない"
    - short: "catch"
      line: 5
      set: { state: "catchで受け止めた" }
      output: "形式エラー"
      verdict: "型が合うcatch節へ飛び、「形式エラー」が出力される"
    - short: "finally"
      line: 7
      set: { state: "finallyを実行" }
      output: "後片付け"
      verdict: "finallyは原則として成功・例外・returnのいずれでも実行される"
    - short: "続行"
      line: 9
      set: { state: "通常の処理に戻った" }
      output: "続行"
      verdict: "受け止めたあとはtryの外の続きが実行され、プログラムは止まらない"
    - short: "再throw"
      line: 4
      verdict: "○ 補足: 投げ直すときはthrow;と書く。throw ex;はスタックトレースの起点を書き換えてしまう"
  summary: "例外は失敗を型付きで伝え、catchが受け止め、finallyが原則として後片付けを実行する。"
tips:
  - "catch (Exception)で全て握りつぶさず、回復できる型だけを受け止めるとよい。"
  - "失敗が通常の分岐なら、int.TryParseのようにboolで返すAPIも検討するとよい。"
  - "リソースの後片付けはfinallyの手書きよりusing文に任せると、書き漏らしを減らせる。"
---

## 概要

例外処理は、失敗したときに通常の戻り値ではなく例外オブジェクトを投げ(`throw`)、呼び出し側の`catch`で受け止める仕組み。受け止める場所が無ければプログラムは異常終了する。`finally`節は原則として成功・例外・`return`のいずれの場合でも実行されるため(プロセス強制終了などでは実行されない)、後片付けの保証に使われる。

## 基礎文法

```csharp
try
{
    int x = int.Parse("abc");
    Console.WriteLine(x);
}
catch (FormatException)
{
    Console.WriteLine("形式エラー");
}
finally
{
    Console.WriteLine("後片付け");
}
Console.WriteLine("続行");
// 出力: 形式エラー / 後片付け / 続行
```

- `catch`は型ごとに複数書け、上から順に型が合うものが選ばれる。派生型を先に、基底型を後に書く
- `catch (FormatException ex) when (...)`のように、条件付きで受ける例外フィルターも書ける
- 自分で投げる場合は`throw new ArgumentException("...")`のように、意味の合う型を選ぶ。独自の例外型を定義することもできる

## つまずきやすい点

- `catch (Exception)`で全て受け止めて何もしないと、バグの兆候まで消えて原因追跡ができなくなる。回復できる例外だけを受け止め、それ以外は投げ直すか落とす
- 投げ直しは`throw;`と書く。`throw ex;`と書くとスタックトレースの起点がその行に書き換わり、元の発生場所が分からなくなる
- 入力ミスのような「よくある失敗」には例外が重い場合がある。`int.TryParse`のように成否を`bool`で返すAPIがあれば、そちらが向く。なお`int.Parse`は範囲外の数値では`OverflowException`を投げる

## 実装例(コード)

```csharp
try
{
    int x = int.Parse("abc");
    Console.WriteLine(x);
}
catch (FormatException)
{
    Console.WriteLine("形式エラー");
}
finally
{
    Console.WriteLine("後片付け");
}
Console.WriteLine("続行");
```

## まとめ

例外は失敗を型付きで伝え、`catch`が型ごとに受け止め、`finally`が原則として後片付けを実行する。握りつぶしを避け、再throwは`throw;`、通常の分岐には`TryParse`系のAPIを使い分ける。
