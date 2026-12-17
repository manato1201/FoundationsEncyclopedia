---
name: インターフェースの基礎
category: プログラミング言語
subcategory: C#
summary: 「何ができるか」という契約を定義し(C# 8以降は既定実装も書ける)、実装は主に各クラスに任せることで、異なる型を同じ扱いでまとめられる仕組み。
operationSteps:
  - label: "インターフェースを定義する"
    note: "IDrawableに、Draw()という約束だけを書く"
  - label: "クラスが実装する"
    note: "Circleが、自分の描き方でDraw()を実装する"
  - label: "別クラスも同じ契約を実装する"
    note: "SquareもIDrawableとして扱えるようになる"
  - label: "Listにまとめる"
    note: "List<IDrawable>に、異なる型を一緒に入れる"
  - label: "foreachで一律に呼ぶ"
    note: "実型を知らなくても、Draw()を呼べる"
visual:
  kind: graph
  directed: true
  question: "CircleとSquareは、どうやって同じListに入って同じように呼ばれる?"
  legend:
    - { key: contract, label: "契約", tone: violet, mark: "約" }
    - { key: impl, label: "実装した", tone: cyan, mark: "実" }
    - { key: called, label: "呼ばれた", tone: green, mark: "呼" }
  nodes:
    - { id: drawable, label: "IDrawable", x: 50, y: 12 }
    - { id: circle, label: "Circle", x: 22, y: 55, hidden: true }
    - { id: square, label: "Square", x: 78, y: 55, hidden: true }
    - { id: list, label: "List", x: 50, y: 90, hidden: true }
  edges:
    - { from: circle, to: drawable }
    - { from: square, to: drawable }
    - { from: list, to: circle }
    - { from: list, to: square }
  steps:
    - short: "契約を定義"
      nodes: { drawable: contract }
      notes: { drawable: "Draw()の約束" }
      focus: [drawable]
      verdict: "IDrawableは「Draw()できる」という約束だけを持つ"
    - short: "Circleが実装"
      nodes: { circle: impl }
      edges: { "circle>drawable": impl }
      notes: { circle: "円を描く" }
      focus: [circle]
      verdict: "Circleが自分の描き方でDraw()を実装する"
    - short: "Squareも実装"
      nodes: { square: impl }
      edges: { "square>drawable": impl }
      notes: { square: "四角を描く" }
      focus: [square]
      verdict: "継承関係のないSquareも、同じ契約を実装すれば同じ扱いになる"
    - short: "Listにまとめる"
      nodes: { list: contract }
      edges: { "list>circle": contract, "list>square": contract }
      notes: { list: "List<IDrawable>" }
      focus: [list]
      verdict: "List<IDrawable>に、CircleとSquareを一緒に入れられる"
    - short: "一律に呼ぶ"
      nodes: { circle: called, square: called }
      focus: [circle, square]
      verdict: "○ foreachでDraw()を呼ぶと、各実型の描き方で「円」「四角」が出力される"
  summary: "インターフェースは契約、クラスは実装。契約の型でまとめれば、実型を知らずに一律に扱える。"
tips:
  - "インターフェース名はIで始め、IDrawableのように能力を表す名前にするとよい。"
  - "クラスは継承は1つだけだが、インターフェースは複数実装できることを使い分けるとよい。"
  - "テストで差し替えたい依存は、具象クラスでなくインターフェース型で受け取るとよい。"
---

## 概要

インターフェースは「何ができるか」という契約(メソッドやプロパティの宣言)だけを定義し、実装は各クラスに任せる仕組み。C# 8以降は既定実装を持つメンバーも書けるが、基本は契約の宣言である。契約を実装したクラスは、継承関係がなくてもインターフェース型として一律に扱えるため、`List<IDrawable>`に円と四角を一緒に入れて同じループで描く、といった書き方ができる。

## 基礎文法

```csharp
// 利用側(トップレベル文)。型宣言より前に置く
var shapes = new List<IDrawable> { new Circle(), new Square() };
foreach (var s in shapes)
{
    s.Draw();   // 円、四角の順に出力される
}

interface IDrawable
{
    void Draw();
}

class Circle : IDrawable
{
    public void Draw() => Console.WriteLine("円");
}

class Square : IDrawable
{
    public void Draw() => Console.WriteLine("四角");
}
```

- 実装側のメソッドは`public`でなければならない(明示的インターフェース実装という例外的な書き方もある)
- クラスが継承できる基底クラスは1つだけだが、インターフェースは複数実装できる
- インターフェースにはプロパティの宣言も書けるが、フィールド(状態)は持てない

## つまずきやすい点

- 抽象クラスとの違い: 抽象クラスは共通の実装や状態を持てるが継承は1つだけ。インターフェースは契約が中心で複数実装できる。「共通の土台」なら抽象クラス、「できることの約束」ならインターフェースが目安
- 契約のメソッドを実装し忘れるとコンパイルエラーになる。これは「約束を守っていない」ことを実行前に知らせるための仕組み
- インターフェース型の変数からは、契約に無いメンバー(実型だけが持つメソッド)は呼べない。必要な操作は契約に含める設計が要る

## 実装例(コード)

```csharp
var shapes = new List<IDrawable> { new Circle(), new Square() };
foreach (var s in shapes)
{
    s.Draw();
}
// 出力: 円
//       四角
```

## まとめ

インターフェースは契約、クラスは実装という分担により、異なる型を契約の型でまとめて一律に扱える。複数実装できる点が、単一継承のクラスと補い合う。
