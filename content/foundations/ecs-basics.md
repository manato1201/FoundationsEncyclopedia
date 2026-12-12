---
name: ECS(Entity Component System)の基礎
category: Framework
subcategory: ゲームエンジン基盤
summary: 「継承」ではなく「データの組み合わせ」でオブジェクトの振る舞いを表現する設計パターン。
operationSteps:
  - label: "エンティティを作る"
    note: "識別子だけを持つ、空の入れ物を作る"
  - label: "コンポーネントでデータを持たせる"
    note: "位置や速さなどの、データだけを、エンティティへ付ける"
  - label: "システムを用意する"
    note: "データの組み合わせに対する、処理を書く"
  - label: "システムがまとめて処理する"
    note: "条件に合うエンティティを、まとめて処理する"
  - label: "組み合わせで振る舞いを変える"
    note: "コンポーネントを付け外しして、振る舞いを変える"
visual:
  kind: grid
  question: 敵・弾・背景を、継承なしでどうやってまとめて動かす?
  legend:
    - key: data
      label: コンポーネント(データ)
      tone: blue
      mark: 値
    - key: target
      label: システムの対象
      tone: green
      mark: ○
    - key: 'off'
      label: 対象外
      tone: gray
      mark: −
  rows:
    - 敵A
    - 敵B
    - 弾
    - 背景
  cols:
    - 位置
    - 速度
    - 体力
    - 描画
  rowLabel: Entity
  colLabel: Component
  steps:
    - short: エンティティ
      values: {}
      cells: {}
      verdict: エンティティはIDだけの空の入れ物。まだ何もできない
    - short: データを付ける
      values:
        0,0: (1,2)
        0,1: (1,0)
        0,2: '10'
        0,3: 敵絵
        1,0: (4,2)
        1,1: (-1,0)
        1,2: '10'
        1,3: 敵絵
        2,0: (2,5)
        2,1: (0,9)
        2,3: 弾絵
        3,0: (0,0)
        3,3: 山絵
      cells:
        0,0: data
        0,1: data
        0,2: data
        0,3: data
        1,0: data
        1,1: data
        1,2: data
        1,3: data
        2,0: data
        2,1: data
        2,3: data
        3,0: data
        3,3: data
      verdict: 位置・速度・体力・描画をデータとして付ける。振る舞いのコードは持たない
    - short: システム
      focus:
        - 0,0
        - 0,1
        - 1,0
        - 1,1
        - 2,0
        - 2,1
      verdict: 移動システムは「位置と速度を持つもの」だけを対象に選ぶ
    - short: まとめて処理
      cells:
        0,0: target
        0,1: target
        0,2: data
        0,3: data
        1,0: target
        1,1: target
        1,2: data
        1,3: data
        2,0: target
        2,1: target
        2,3: data
        3,0: 'off'
        3,3: data
      values:
        0,0: (2,2)
        0,1: (1,0)
        0,2: '10'
        0,3: 敵絵
        1,0: (3,2)
        1,1: (-1,0)
        1,2: '10'
        1,3: 敵絵
        2,0: (2,14)
        2,1: (0,9)
        2,3: 弾絵
        3,0: (0,0)
        3,3: 山絵
      verdict: ○ 敵も弾も同じ処理で進む。速度のない背景は対象外で動かない
    - short: 組み合わせ
      clear: true
      cells:
        0,0: data
        0,2: data
        0,3: data
        1,0: target
        1,1: target
        1,2: data
        1,3: data
        2,0: target
        2,1: target
        2,3: data
        3,0: data
        3,3: data
      values:
        0,0: (2,2)
        0,2: '10'
        0,3: 敵絵
        1,0: (3,2)
        1,1: (-1,0)
        1,2: '10'
        1,3: 敵絵
        2,0: (2,14)
        2,1: (0,9)
        2,3: 弾絵
        3,0: (0,0)
        3,3: 山絵
      verdict: 敵Aの速度を外すと、その場で止まる。クラスを増やさず振る舞いが変わる
  summary: EntityはID、Componentはデータ、Systemは条件に合う全員への処理。付け外しで振る舞いが変わる。
tips:
  - 新しい敵種を作るときは継承を増やす前に、既存コンポーネントの組み合わせで表せないか確かめるとよい
  - システム同士が直接参照し合うと利点が薄れるので、やり取りはコンポーネントのデータ経由に寄せるとよい
  - 大量の同種オブジェクトを高速に処理する場面で効く設計なので、全てをECS化する必要はない
---

## 概要

ECS(Entity Component System)は、多くのゲームエンジンの内部やパフォーマンス重視のシステムで採用される設計パターン。オブジェクト指向の「継承」でクラス階層を作る代わりに、Entity(識別子)にComponent(純粋なデータ)を組み合わせ、System(振る舞いを処理するロジック)がそれらを横断的に処理する。

## 基礎文法

3つの要素の役割分担:

- **Entity**: それ自体はデータを持たない、単なるID(「何かが存在する」という印だけ)
- **Component**: 位置・速度・体力など、純粋なデータの塊(振る舞いのコードは持たない)
- **System**: 「PositionとVelocityを持つ全Entity」のように条件に合うEntity群をまとめて処理するロジック

## つまずきやすい点

- オブジェクト指向の「継承」に慣れていると、「Enemyクラスを継承してBossクラスを作る」という発想が染み付いているため、「継承せずコンポーネントの組み合わせで差別化する」という発想の転換に最初は戸惑いやすい
- Systemはデータ(Component)への参照だけを持ち、Entity間の直接参照(オブジェクト指向的な「このオブジェクトが別のオブジェクトを持つ」関係)を避けるのが基本方針。ここを崩すとECSの並列処理・キャッシュ効率のメリットが薄れる
- 「継承ベースの設計をECSに書き換える」判断は常に必要なわけではない。大量の同種オブジェクトを高速に処理する必要がある場面で特に威力を発揮する設計であり、全てをECS化する必要はない

## 実装例(コード)

```csharp
// Component: データのみ
struct Position { public float X, Y; }
struct Velocity { public float X, Y; }

// System: PositionとVelocityを持つEntity群をまとめて処理する
void MovementSystem(ref Position pos, in Velocity vel, float deltaTime) {
    pos.X += vel.X * deltaTime;
    pos.Y += vel.Y * deltaTime;
}
```
