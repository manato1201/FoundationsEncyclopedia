---
name: デザインパターンの分類
category: IT知識
subcategory: ソフトウェア工学・開発プロセス
summary: よく現れる設計上の問題に対する「型」となる解決策の集合。生成・構造・振る舞いの3種類に大別される。
operationSteps:
  - label: 繰り返し現れる設計上の問題を認識する
    note: 同じような課題に何度も遭遇していることに気づく
  - label: 生成・構造・振る舞いのどれに当たるか分類する
    note: オブジェクトの生成方法か、組み合わせ方か、責務分担かを見極める
  - label: 該当するパターンの解決策を検討する
    menuPath: "Factory Method, Adapter, Observer 等"
  - label: 過剰でないかを判断する
    note: 単純な問題に無理にパターンを当てはめて複雑化させていないか確認する
visual:
  kind: compare
  question: GoFの23パターンは、何の悩みで3つに分かれる?
  columns:
    - id: create
      label: 生成
      tag: CREATIONAL
      tone: blue
      units:
        count: 5
        cols: 5
        label: パターン数
    - id: struct
      label: 構造
      tag: STRUCTURAL
      tone: cyan
      units:
        count: 7
        cols: 7
        label: パターン数
    - id: behave
      label: 振る舞い
      tag: BEHAVIORAL
      tone: violet
      units:
        count: 11
        cols: 6
        label: パターン数
  steps:
    - short: 問題を認識
      cells:
        create:
          lit: 0
          order: all
          text: 作り方が散らばっている
        struct:
          lit: 0
          order: all
          text: 組み合わせが絡んでいる
        behave:
          lit: 0
          order: all
          text: 責務分担が曖昧
      verdict: 同じような設計上の課題に繰り返し遭遇していることに気づく
    - short: 分類する
      cells:
        create:
          lit: 5
          order: all
          text: 生成方法の悩み
        struct:
          lit: 7
          order: all
          text: 組み合わせ方の悩み
        behave:
          lit: 11
          order: all
          text: 責務分担の悩み
      verdict: 生成5・構造7・振る舞い11のどれに当たるかを見極める
    - short: 候補を検討
      cells:
        create:
          lit: 1
          order: row
          mark: good
          text: Factory Methodなど
        struct:
          lit: 1
          order: row
          mark: good
          text: Adapter、Decoratorなど
        behave:
          lit: 1
          order: row
          mark: good
          text: Observer、Strategyなど
      verdict: 該当分類から候補を出し、言語機能で簡潔に書けないかも比べる
    - short: 過剰でないか
      cells:
        create:
          lit: 5
          order: all
          mark: fair
          text: 単純なら直接作ればよい
        struct:
          lit: 7
          order: all
          mark: fair
          text: 層を増やしすぎない
        behave:
          lit: 11
          order: all
          mark: fair
          text: 分岐1つなら関数で足りる
      verdict: △ 単純な問題に当てはめると、パターンのためのパターンになる
  summary:
    title: 3分類と代表例
    columns:
      - 生成
      - 構造
      - 振る舞い
    rows:
      - label: 悩み
        cells:
          - 作り方
          - 組み合わせ方
          - 責務分担
      - label: 代表例
        cells:
          - Factory Method
          - Adapter
          - Observer
      - label: 数
        cells:
          - '5'
          - '7'
          - '11'
    note: 名前より、そのパターンが解く問題の本質を理解する。
tips:
  - パターン名を先に決めず、繰り返し出る問題を一文で書いてから分類すると選びやすい
  - ラムダ式やeventなど言語機能で書けるなら、型を増やさずそちらを比べるとよい
  - 候補が複数あるときは、将来の変更可能性とチームの理解度で選ぶとよい
---

## 概要

デザインパターンは、ソフトウェア設計で繰り返し現れる問題に対する、再利用可能な解決策のカタログ。有名な「GoF(Gang of Four)デザインパターン」は、23種類のパターンを「生成に関するパターン」「構造に関するパターン」「振る舞いに関するパターン」の3つに分類している。

## 基礎文法

3分類とその代表例:

- **生成に関するパターン**: オブジェクトの生成方法を抽象化する(Factory Method、Singleton、Builder等)
- **構造に関するパターン**: クラスやオブジェクトの組み合わせ方を扱う(Adapter、Decorator、Composite等)
- **振る舞いに関するパターン**: オブジェクト間の責務分担やアルゴリズムの構造を扱う(Observer、Strategy、State等)

```csharp
// Observerパターンの例: C#のeventキーワードは、まさにこのパターンの言語レベルでの実装
public class Health
{
    public event Action<int> OnDamaged; // 「観察者」が変化を購読する
}
```

## つまずきやすい点

- デザインパターンは「これを使えば良い設計になる」という魔法の道具ではない。適用すべきでない場面で無理に使うと、単純な問題を過度に複雑化させる「パターンのための パターン」になりがち
- 同じ問題に対して複数のパターンが候補になりうることが多く、「唯一の正解」があるわけではない。プロジェクトの規模・将来の変更可能性・チームの理解度を踏まえて選択する必要がある
- 現代のプログラミング言語には、GoFパターンが考案された当時にはなかった機能(ラムダ式、`event`キーワード、ジェネリクス等)が備わっており、それらの言語機能自体が特定のパターンを簡潔に表現できることがある。パターンの「名前」を覚えるより、その名前が解決しようとしている「問題の本質」を理解する方が実務的な価値が高い

## 実装例(コード)

```typescript
// Strategyパターンの例: アルゴリズムを実行時に切り替え可能にする
type SortStrategy = (items: number[]) => number[];

function sortWith(items: number[], strategy: SortStrategy): number[] {
  return strategy(items);
}
```
