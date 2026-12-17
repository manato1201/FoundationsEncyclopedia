---
name: 継承とポリモーフィズムの基礎
category: プログラミング言語
subcategory: C#
summary: 基底クラスのvirtualメソッドを派生クラスがoverrideし、基底型の変数から呼んでも実型の実装が動く仕組み。
operationSteps:
  - label: "基底にvirtualメソッドを置く"
    note: "Animal.Speak()を、上書き可能として宣言する"
  - label: "派生でoverrideする"
    note: "Dogが、鳴き声を「ワン」に上書きする"
  - label: "基底型の変数から呼ぶ"
    note: "Animal型でも、実型Dogの実装が呼ばれる"
  - label: "newは隠すだけで上書きでない"
    note: "Catのnewは、基底型経由では基底の実装になる"
  - label: "実型の変数から呼ぶ"
    note: "Cat型から呼べば、Catの実装が呼ばれる"
visual:
  kind: trace
  language: csharp
  question: "Animal型の変数からSpeak()を呼ぶと、誰の実装が動く?"
  code: |-
    Animal a = new Dog();
    Console.WriteLine(a.Speak());
    Animal b = new Cat();
    Console.WriteLine(b.Speak());
    Cat c = new Cat();
    Console.WriteLine(c.Speak());
    class Animal {
      public virtual string
        Speak() => "...";
    }
    class Dog : Animal {
      public override string
        Speak() => "ワン";
    }
    class Cat : Animal {
      public new string
        Speak() => "ニャー";
    }
  vars:
    - { id: a, label: "a: Animal型" }
    - { id: b, label: "b: Animal型" }
    - { id: c, label: "c: Cat型" }
  panes: [vars, output]
  steps:
    - short: "virtual"
      line: 8
      verdict: "Animal.Speak()はvirtualで、派生が上書きできる"
    - short: "override"
      line: 12
      verdict: "Dogはoverrideで鳴き声を「ワン」に上書きする"
    - short: "基底型から呼ぶ"
      line: 2
      set: { a: "Dogの実体" }
      output: "ワン"
      verdict: "○ aの型はAnimalでも、呼ばれるのは実型Dogの実装"
    - short: "newの落とし穴"
      line: 4
      set: { b: "Catの実体" }
      output: "..."
      verdict: "× Catのnewは隠すだけ。Animal型経由では基底の「...」が呼ばれる"
    - short: "実型から呼ぶ"
      line: 6
      set: { c: "Catの実体" }
      output: "ニャー"
      verdict: "Cat型の変数から呼べば、Catの実装「ニャー」になる"
  summary: "overrideは実型で決まる上書き、newは宣言型で決まる隠蔽。ポリモーフィズムにはoverrideを使う。"
tips:
  - "上書きの意図があるときはnewでなくoverrideを書き、virtualの付け忘れを疑うとよい。"
  - "基底の実装も併せて使いたいときは、base.Speak()で明示的に呼ぶとよい。"
  - "これ以上上書きさせたくないメソッドにはsealed overrideを付けるとよい。"
---

## 概要

継承は基底クラスの性質を引き継いだ派生クラスを作る仕組みで、C#では基底クラスは1つだけ継承できる。基底のメソッドに`virtual`を付け、派生で`override`すると、基底型の変数から呼んでも実行時の実型の実装が動く。これがポリモーフィズム(多態性)で、異なる派生型を基底型として一律に扱える。

## 基礎文法

```csharp
// 利用側(トップレベル文)。型宣言より前に置く
Animal a = new Dog();
Console.WriteLine(a.Speak());   // ワン(実型Dogの実装)

class Animal
{
    public virtual string Speak() => "...";
}

class Dog : Animal
{
    public override string Speak() => "ワン";
}
```

- `abstract`メソッドは基底に実装を持たず、派生に実装を強制する。`abstract`クラス自体は生成できない
- 派生クラスのコンストラクタから`base(...)`で基底のコンストラクタを呼べる
- `sealed override`を付けると、それより下の派生で上書きできなくなる

## つまずきやすい点

- `new`と`override`の違いが最大の落とし穴。`new`は基底のメソッドを「隠す」だけで、基底型の変数から呼ぶと基底の実装が動く。意図せず`new`になっている場合は、`virtual`の付け忘れやシグネチャの不一致を疑う
- `virtual`でないメソッドは上書きできない。基底側で上書きを許可するかどうかを決める設計になる
- 継承は「is-a(〜の一種)」の関係に使うもの。再利用したいだけなら、フィールドとして持つ合成や、インターフェースの実装の方が結合が弱く済むことが多い

## 実装例(コード)

```csharp
Animal a = new Dog();
Console.WriteLine(a.Speak());   // ワン
Animal b = new Cat();
Console.WriteLine(b.Speak());   // ...(newは基底型経由では基底の実装)
Cat c = new Cat();
Console.WriteLine(c.Speak());   // ニャー

class Animal { public virtual string Speak() => "..."; }
class Dog : Animal { public override string Speak() => "ワン"; }
class Cat : Animal { public new string Speak() => "ニャー"; }
```

## まとめ

`virtual`と`override`の組で、呼び出し先が実型で決まるポリモーフィズムが得られる。`new`は隠蔽にすぎず基底型経由では効かないため、上書きの意図では必ず`override`を使う。
