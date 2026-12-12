---
name: 自作関数(メソッド)の基礎
category: プログラミング言語
subcategory: C#
masteryBadge: done
summary: C#では関数はクラス内の「メソッド」として定義する。引数・戻り値・アクセス修飾子の組み合わせが基本。
operationSteps:
  - label: "メソッドを定義する"
    note: "クラスの中に、アクセス修飾子・戻り値の型・名前・引数を書く"
  - label: "本体を書いて値を返す"
    note: "処理を書き、return で結果を返す"
  - label: "呼び出して引数を渡す"
    note: "引数の値を渡して、メソッドを呼ぶ"
  - label: "ref・outで渡し方を変える"
    note: "参照渡しや、複数の値の返却ができる"
  - label: "オーバーロードで使い分ける"
    note: "同じ名前で、引数の違うメソッドを定義できる"
visual:
  kind: trace
  language: csharp
  question: out 引数とオーバーロードで、呼び出しはどう変わる?
  code: |-
    int Add(int a, int b) { return a + b; }
    double Add(double a, double b) { return a + b; }
    bool TryParseCommand(string input, out int result)
    {
        if (int.TryParse(input, out result)) return true;
        result = 0;
        return false;
    }
    int sum = Add(2, 3);
    bool ok = TryParseCommand("42", out int value);
    double total = Add(1.5, 2.5);
  vars:
    - id: sum
      label: sum
    - id: ok
      label: ok
    - id: value
      label: value(out)
    - id: total
      label: total
  panes:
    - vars
    - output
  steps:
    - short: 定義
      line: 1
      verdict: 戻り値の型・名前・引数を書いてメソッドを定義する(通常はクラスの中)
    - short: return
      line: 1
      verdict: 呼び出されたときに本体で a + b を計算し、return で結果を返す
    - short: 呼び出す
      line: 9
      set:
        sum: '5'
      verdict: Add(2, 3) は int 版が選ばれ、sum は5になる
    - short: outで返す
      line: 10
      set:
        ok: 'true'
        value: '42'
      verdict: ○ 成功かどうかは戻り値 true、結果の42は out 引数で受け取る
    - short: オーバーロード
      line: 11
      set:
        total: '4.0'
      verdict: Add(1.5, 2.5) は引数の型で double 版が選ばれ、total は4.0になる
  summary: 引数は値渡しが基本で、ref/out を付けると変数そのものへの参照渡しになる。参照型は参照のコピーが渡るため、要素の書き換えは ref なしでも呼び出し元に反映される。同じ名前でも引数の型が違えば別のメソッドとして使い分けられる。
tips:
  - 失敗しうる変換は TryParse の形にし、成否は戻り値、結果は out で受けると呼び出し側が読みやすい。
  - '省略可能な引数が増えたら、名前付き引数で amount: 10 のように書くと取り違えを防げる。'
  - オーバーロードが増えたら、意図した版が呼ばれているか引数の型を見て確かめるとよい。
---

## 概要

C#はクラスベースのオブジェクト指向言語のため、関数はトップレベルには置けず(トップレベルステートメントを除き)、クラスの中に「メソッド」として定義するのが基本形。戻り値の型・メソッド名・引数リストを明示する静的型付けの文法を持つ。

## 基礎文法

```csharp
// 戻り値の型 メソッド名(引数の型 引数名, ...)
int Add(int a, int b)
{
    return a + b;
}

// 戻り値がない場合はvoidを使う
void PrintMessage(string message)
{
    Debug.Log(message);
}

// デフォルト引数(呼び出し側で省略可能)
void TakeDamage(int amount, bool isCritical = false)
{
    // ...
}

// 名前付き引数(順序を気にせず指定できる)
TakeDamage(amount: 10, isCritical: true);
```

## つまずきやすい点

- 引数は基本的に値渡し(値のコピーが渡される)だが、`ref`/`out`キーワードを付けると参照渡しになり、呼び出し先での変更が呼び出し元にも反映される。参照型は参照のコピーが渡るため、要素の書き換えは`ref`なしでも呼び出し元に反映される。この挙動の違いを意識せずに使うと、意図しない副作用や、逆に反映されない変更に戸惑うことがある
- `out`引数は「呼び出し先で必ず値を設定する」ことが保証される代わりに、呼び出し前の初期値を持たない。`TryParse`のような「成功したかどうかを戻り値で返しつつ、結果を`out`で受け取る」パターンが標準ライブラリで頻出する
- 同じ名前で引数の型・数が異なる複数のメソッドを定義できる(メソッドのオーバーロード)。呼び出し時にどのオーバーロードが選ばれるかは引数の型で決まるため、意図と異なるオーバーロードが呼ばれてしまう「曖昧な呼び出し」に気づきにくいことがある

## 実装例(コード)

```csharp
// out引数を使った典型例
bool TryParseCommand(string input, out int result)
{
    if (int.TryParse(input, out result))
    {
        return true;
    }
    result = 0;
    return false;
}
```
