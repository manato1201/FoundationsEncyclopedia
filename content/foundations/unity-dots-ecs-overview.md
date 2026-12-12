---
name: "DOTSとECSの概要(Unity)"
category: ツール別
subcategory: "Unity"
summary: "データ中心の設計で、大量のオブジェクトを高速に処理する、Unityの仕組みの全体像。"
operationSteps:
  - label: "従来の方法の課題を知る"
    note: "オブジェクトごとにスクリプトを持つ方法は、数が極端に多いと、処理が重くなる"
  - label: "データと処理を分ける"
    note: "ECSでは、データ(コンポーネント)と、処理(システム)を分ける"
  - label: "エンティティにデータを持たせる"
    note: "エンティティは、ただの識別子で、データの組み合わせで性質が決まる"
  - label: "システムがまとめて処理する"
    note: "同じコンポーネント構成のエンティティ同士では、同種データがチャンク内に連続して並び、まとめて高速に処理できる"
  - label: "Job SystemとBurstで高速化する"
    note: "並列処理とコンパイルの最適化を組み合わせて、さらに速くする"
visual:
  kind: compare
  question: 敵が1万体いたら、データの並び方は処理をどう変える?
  columns:
    - id: go
      label: 従来(GameObject)
      tag: OBJECT
      tone: amber
      units:
        count: 16
        cols: 4
        label: メモリ上のデータ(散らばる)
    - id: ecs
      label: ECS
      tag: DATA
      tone: cyan
      units:
        count: 36
        cols: 6
        label: チャンク内で連続
  steps:
    - short: 課題を知る
      cells:
        go:
          lit: 16
          order: diagonal
          mark: poor
          text: オブジェクトごとにスクリプト
          note: 数が極端に多いと重い
        ecs:
          lit: 0
          order: all
          text: まだ使っていない
      verdict: 1万体を1つずつ回すと、データが散らばっていて読み取りが遅い
    - short: 分ける
      cells:
        go:
          lit: 16
          order: diagonal
          text: データと処理が同じ場所
        ecs:
          lit: 18
          order: row
          text: データと処理を分ける
          note: コンポーネントとシステム
      verdict: ECSでは、データ(コンポーネント)と処理(システム)を分ける
    - short: エンティティ
      cells:
        go:
          lit: 16
          order: diagonal
          text: 見た目も動きも1つの塊
        ecs:
          lit: 27
          order: row
          text: 識別子+データの組み合わせ
          note: 位置・速度・体力など
      verdict: エンティティはただの識別子。性質は持っているデータの組み合わせで決まる
    - short: まとめて処理
      cells:
        go:
          lit: 16
          order: diagonal
          mark: fair
          text: 散らばったデータを拾い集める
        ecs:
          lit: 36
          order: row
          mark: good
          text: 連続したデータを順に処理
      verdict: ○ 同じコンポーネント構成のチャンク内では同種データが連続するので、システムがまとめて高速に処理できる
    - short: 並列と最適化
      cells:
        go:
          lit: 16
          order: diagonal
          mark: fair
          text: メインスレッド中心
        ecs:
          lit: 36
          order: all
          mark: good
          text: Job System+Burst
          note: 並列処理と機械語の最適化
      verdict: ○ 並列化とコンパイル最適化を重ねる。ただし同種が大量の場面で効く設計
  summary: データ中心に並べ替えて、まとめて・並列に処理するのがDOTS。少量のオブジェクトには従来方式で足りる。
tips:
  - 同種オブジェクトが大量にないゲームでは、学習負担に見合わないので導入前に規模を確かめる
  - GameObject中心の考え方と大きく違うので、小さい試作で感触を確かめてから本採用するとよい
  - APIは版で変わることがあるので、使っている版のドキュメントで書き方を確かめる
---

## 概要

**DOTS**(Data-Oriented Technology Stack)は、Unityの、**データ中心**の設計で、大量のオブジェクトを高速に処理するための技術群。**ECS**は、データ(コンポーネント)と処理(システム)を分ける設計。**Job System**と**Burst**と組み合わせて使う。

## 基礎文法

| 用語 | 意味 |
| --- | --- |
| エンティティ | 識別子(中身はデータの組み合わせ) |
| コンポーネント | データだけを持つ構造体 |
| システム | データをまとめて処理する |

## つまずきやすい点

- 従来のGameObject中心の作り方とは、考え方が大きく違う。学習の負担がある
- すべてのゲームに必要なわけではない。大量の同種のオブジェクトを扱うときに、効果が出る
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```csharp
using Unity.Entities;

// データだけを持つコンポーネントの例(APIの詳細は版によって異なる)
public struct Speed : IComponentData
{
    public float Value;
}
```
