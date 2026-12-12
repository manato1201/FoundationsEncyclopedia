---
name: 拡張メソッド
category: プログラミング言語
subcategory: C#
summary: 既存の型のソースコードを変更せずに、あたかもメンバーメソッドのように新しい機能を追加できる仕組み。
operationSteps:
  - label: "追加したい機能を決める"
    note: "既存の型に、あとから足したい処理を決める"
  - label: "静的クラスに静的メソッドを書く"
    note: "最初の引数に、this を付けて、対象の型を指定する"
  - label: "名前空間を読み込む"
    note: "using で、拡張メソッドを含む名前空間を読み込む"
  - label: "メンバーのように呼び出す"
    note: "対象の型の変数から、ドットでつないで呼べる"
  - label: "既存の型は変更されない"
    note: "実際には静的メソッドで、元の型のコードは変わらない"
visual:
  kind: trace
  language: csharp
  question: string に無い IsNullOrBlank は、どうして呼べる?
  code: |-
    namespace MyExtensions
    {
        public static class StringExtensions
        {
            public static bool IsNullOrBlank(this string? value)
                => string.IsNullOrWhiteSpace(value);
        }
    }
    // 呼び出し側(別ファイル)
    using MyExtensions;
    string input = "  ";
    bool blank = input.IsNullOrBlank();
  vars:
    - id: input
      label: input
    - id: blank
      label: blank
  panes:
    - vars
    - output
  steps:
    - short: 機能を決める
      line: 11
      set:
        input: '"  "'
      verdict: 空白だけの文字列を判定する処理を、string に足したい
    - short: 静的メソッド
      line: 5
      verdict: static class の static メソッドで、第一引数の this string が拡張対象を示す
    - short: usingする
      line: 10
      verdict: 拡張メソッドを含む名前空間を using で読み込むと、候補に現れる
    - short: 呼び出す
      line: 12
      set:
        blank: 'true'
      verdict: ○ input.IsNullOrBlank() とメンバーのように呼べて、空白だけなので true になる
    - short: 型は不変
      line: 12
      verdict: 実体は静的メソッド呼び出しで、string 自体は変わらず private メンバーにも触れない
  summary: 拡張メソッドは this 付き第一引数を持つ静的メソッド。using した範囲でメンバーのように呼べるが、元の型は変更されない。
tips:
  - 呼べないときは、まず拡張メソッドの名前空間を using しているか確かめるとよい。
  - 同じシグネチャの拡張メソッドを両方の名前空間からusingすると、呼び出しが曖昧でコンパイルエラーになる。衝突を検索して確かめるとよい。
  - プロジェクト固有の都合の処理は、拡張メソッドより通常のヘルパー関数に置く方が責務が見えやすい。
---

## 概要

拡張メソッドは、既存の型(自作クラスだけでなく`string`のような組み込み型・他社製ライブラリの型も含む)に対して、ソースコードを変更せずに新しいメソッドを追加できたかのように見せる仕組み。LINQの`Where`/`Select`も、実は`IEnumerable<T>`に対する拡張メソッドとして実装されている。

## 基礎文法

```csharp
namespace MyExtensions
{
    public static class StringExtensions
    {
        // 第一引数のthisが拡張対象の型を示す
        public static bool IsNullOrBlank(this string? value)
        {
            return string.IsNullOrWhiteSpace(value);
        }
    }
}
```

呼び出し側(別ファイル):

```csharp
using MyExtensions;

// あたかもstringのメンバーメソッドのように呼べる
string input = "  ";
bool blank = input.IsNullOrBlank();
```

- 拡張メソッドは`static class`内の`static`メソッドとして定義する
- 第一引数に`this`修飾子を付けた型が、拡張対象の型になる

## つまずきやすい点

- 拡張メソッドは実際にはただの静的メソッド呼び出しに過ぎず、対象オブジェクトの`private`メンバーにはアクセスできない。「インスタンスメソッドのように見える」だけであり、カプセル化を破れるわけではない
- 同じシグネチャの拡張メソッドが複数の名前空間にあると、両方を`using`した場所では呼び出しが曖昧だとしてコンパイルエラーになる(内側の名前空間にあるものが優先される等、優先順位に差がある場合はそちらが選ばれる)
- 何でもかんでも拡張メソッド化すると、その型の「本来の責務」が見えにくくなる。特定のドメイン(このプロジェクトの都合)に依存する処理は拡張メソッドよりも通常のヘルパー関数の方が適切なこともある

## 実装例(コード)

```csharp
public static class TransformExtensions
{
    public static void ResetLocal(this Transform transform)
    {
        transform.localPosition = Vector3.zero;
        transform.localRotation = Quaternion.identity;
        transform.localScale = Vector3.one;
    }
}
```
