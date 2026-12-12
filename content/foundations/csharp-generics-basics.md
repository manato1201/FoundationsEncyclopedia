---
name: ジェネリクスの基礎
category: プログラミング言語
subcategory: C#
masteryBadge: done
summary: 型をパラメータとして受け取ることで、型安全性を保ったまま再利用可能なクラス・メソッドを書く機能。
operationSteps:
  - label: "型パラメータを宣言する"
    note: "例: class Box<T>。Tが、後で決まる型"
  - label: "Tを使って処理を書く"
    note: "型に依存しない、共通の処理を書く"
  - label: "使うときに型を指定する"
    note: "Box<int> のように、具体的な型を渡す"
  - label: "型安全に使える"
    note: "異なる型を入れようとすると、コンパイルエラーになる"
  - label: "制約で型の範囲を絞る"
    note: "where で、型が満たすべき条件を指定できる"
visual:
  kind: trace
  language: csharp
  question: Box<T> の T を int と string に変えると、何が守られる?
  code: |-
    var intBox = new Box<int> { Value = 42 };
    var strBox = new Box<string> { Value = "剣" };
    // intBox.Value = "盾"; はコンパイルエラー
    T Max<T>(T a, T b) where T : IComparable<T>
        => a.CompareTo(b) >= 0 ? a : b;
    int bigger = Max(3, 7);
    class Box<T> { public T Value; }
  vars:
    - id: intBox
      label: intBox.Value
    - id: strBox
      label: strBox.Value
    - id: bigger
      label: bigger
  panes:
    - vars
    - output
  steps:
    - short: Tを宣言
      line: 7
      verdict: Box<T> の T は、使うときに決まる型の置き場所になる
    - short: Tで書く
      line: 7
      verdict: Value の型を T と書くことで、型に依存しない共通の入れ物になる
    - short: 型を指定
      line: 2
      set:
        intBox: '42'
        strBox: '"剣"'
      verdict: Box<int> には42、Box<string> には「剣」が入る。同じ定義を再利用できる
    - short: 型安全
      line: 3
      verdict: × intBox.Value に「盾」を入れようとすると、実行前にコンパイルエラーになる
    - short: 制約
      line: 6
      set:
        bigger: '7'
      verdict: '○ where T : IComparable<T> と絞ることで CompareTo が使え、Max(3, 7) は7になる'
  summary: ジェネリクスは型をパラメータ化して再利用しつつ、違う型の混入をコンパイル時に防ぐ。where 制約で受け付ける型を絞ることで、CompareTo のような操作を使えるようにできる。
tips:
  - 値型を object で扱ってボックス化していないか、頻繁に生成する箇所では確かめるとよい。
  - T に演算子を使いたくなったら、where 制約で必要なインターフェースを指定できないか検討するとよい。
  - プールのような再利用の仕組みは ObjectPool<T> の形にすると、型ごとに書き直さずに済む。
---

## 概要

C#のジェネリクスは、クラスやメソッドが扱う型を呼び出し側で指定できるようにする機能。`List<T>`や`Dictionary<TKey, TValue>`のようなコレクション型は全てジェネリクスで実装されており、`object`型にキャストして使うより型安全かつボックス化(値型のヒープ確保)のコストも避けられる。

## 基礎文法

```csharp
public class ObjectPool<T> where T : new()
{
    private readonly Stack<T> pool = new();

    public T Rent() => pool.Count > 0 ? pool.Pop() : new T();
    public void Return(T item) => pool.Push(item);
}

var pool = new ObjectPool<Bullet>();
Bullet bullet = pool.Rent();
```

- `where T : new()`のような制約(constraint)で、型パラメータが満たすべき条件を指定できる
- 制約には他にも`where T : class`(参照型限定)、`where T : struct`(値型限定)、`where T : IComparable`(インターフェース実装限定)などがある

## つまずきやすい点

- ジェネリック型に対してさらに制約なしで演算子(`+`等)を使おうとすると、コンパイルエラーになる。型パラメータは「何でもありうる型」として扱われるため、共通のインターフェースを介して操作する必要がある
- 値型(struct)をジェネリクスなしで`object`として扱うとボックス化が発生しGCの負荷が増えるが、ジェネリクスを正しく使えばボックス化を避けられる。Unityのオブジェクトプールのような頻繁に生成/破棄が発生する箇所で特に効いてくる

## 実装例(コード)

```csharp
T Max<T>(T a, T b) where T : IComparable<T>
{
    return a.CompareTo(b) >= 0 ? a : b;
}
```
