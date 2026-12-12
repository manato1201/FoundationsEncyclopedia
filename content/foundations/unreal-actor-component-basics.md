---
name: Actorとコンポーネントの基礎
category: ツール別
subcategory: UnrealEngine
masteryBadge: next
summary: シーンに配置できる基本単位(Actor)と、その振る舞い・見た目を構成する部品(Component)の関係。
operationSteps:
  - label: "Actorを配置する"
    note: "シーンに置ける、基本の単位として、Actorを置く"
  - label: "ルートコンポーネントを確認する"
    note: "位置・回転・スケールは、ルートのSceneComponentが持つ。最初のSceneComponentがルートになる"
  - label: "コンポーネントを追加する"
    note: "見た目や動きなどの、部品を、ルートの子としてActorへ付ける"
  - label: "コンポーネントを組み合わせる"
    note: "メッシュ・コリジョン・ライトなどを、組み合わせる"
  - label: "Blueprintで振る舞いを書く"
    note: "イベントグラフで、Actorの動きを作る"
visual:
  items:
    - id: actor
      label: BP_Door(Actor)
      note: ワールドに置ける入れ物
    - hidden: true
      id: root
      label: SceneComponent
      parent: actor
      tag: ROOT
    - hidden: true
      id: mesh
      label: StaticMeshComponent
      note: ドアの見た目
      parent: root
    - hidden: true
      id: collision
      label: BoxCollision
      note: 当たり判定
      parent: root
    - hidden: true
      id: light
      label: PointLight
      note: 上のランプ
      parent: root
    - hidden: true
      id: graph
      label: イベントグラフ
      note: 開く動き
      parent: actor
  kind: tree
  legend:
    - key: root
      label: ルート(位置の基準)
      mark: 根
      tone: amber
    - key: part
      label: 部品
      mark: 部
      tone: blue
    - key: logic
      label: 振る舞い
      mark: 動
      tone: green
  mode: tree
  question: Actorを動かすと、付けた部品はどうなる?
  steps:
    - reveal:
        - actor
        - root
      short: 配置
      state:
        root: root
      values:
        actor: (0, 0, 0)
      verdict: 位置・回転・スケールはルートのSceneComponentが持ち、まだ見た目はない
    - reveal:
        - mesh
        - collision
      short: 部品追加
      state:
        collision: part
        mesh: part
      values:
        collision: (0, 0, 100)
        mesh: (0, 0, 100)
      verdict: メッシュと当たり判定を付けると、見えて当たるドアになる
    - focus:
        - root
      reveal:
        - root
      short: ルート確認
      state:
        root: root
      verdict: 最初のSceneComponentがルートになり、子はその相対位置で追従する
    - reveal:
        - light
      short: 組み合わせ
      state:
        light: part
      values:
        actor: (500, 0, 0)
      verdict: ○ Actorを500動かすと、メッシュも判定もライトも一緒に付いてくる
    - reveal:
        - graph
      run:
        - graph
        - mesh
      short: 振る舞い
      state:
        graph: logic
      verdict: ○ イベントグラフがメッシュを回すと、ドアが開く動きになる
  summary: Actor=入れ物、Component=部品。ルートを基準に子が追従するので、部品の組み合わせで機能を作る。
  valueLabel: 相対位置
tips:
  - 部品を増やす前に、その機能は別Actorに分けたほうが再利用しやすくないか確かめるとよい
  - 意図しない位置に追従したら、ルートと親子関係と相対座標を最初に確かめる
  - CharacterやPawnで足りるなら素のActorから作らず、既存クラスの機能を使うとよい
---

## 概要

Unreal Engineでは、ワールドに配置できるオブジェクトはすべて`Actor`(またはそのサブクラス)である。Actorの位置・回転・スケールはルートコンポーネント（SceneComponent）が担い、Actorは部品をまとめる「入れ物」で、実際の見た目や振る舞いは、Actorにアタッチされた`Component`(メッシュを表示するStaticMeshComponent、当たり判定を持つCollisionComponent等)が担う。

## 基礎文法

- **Actor**: ワールドに配置できる基本単位。位置・回転・スケールはルートコンポーネントが持つ
- **Component**: Actorにアタッチして機能を追加する部品(見た目、当たり判定、物理挙動、カメラなど)
- **Pawn**: プレイヤーやAIが操作できるActorのサブクラス
- **Character**: 二足歩行キャラクター向けの機能(移動・ジャンプ等)を最初から備えたPawnのサブクラス

## つまずきやすい点

- 「1つのActorに機能を全部詰め込む」設計と「小さなActor+Componentの組み合わせ」設計のどちらもできてしまうため、設計方針を決めずに進めるとActorが肥大化しやすい。Unreal Engine自体はComponentベースの分割を推奨する設計になっている
- Componentの階層(親子関係)を誤ると、意図しない位置に追従してしまう。ルートコンポーネントとその子コンポーネントの相対座標の関係を理解しておく必要がある
- Character/Pawnのようなあらかじめ機能が組み込まれたクラスを使うか、素のActorから組み立てるかは、必要な機能の量とカスタマイズの自由度のトレードオフで選ぶ

## 実装例(コード)

このエントリはエンジンのクラス階層・構造が主題のため、コード例の代わりに上記の用語整理で関係性をまとめています。
