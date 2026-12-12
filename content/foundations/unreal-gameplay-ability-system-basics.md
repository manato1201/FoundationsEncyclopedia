---
name: Gameplay Ability Systemの基礎
category: ツール別
subcategory: UnrealEngine
masteryBadge: advanced
summary: スキル・ステータス・効果(バフ/デバフ)を、拡張性の高い共通の枠組みで管理するUnreal公式のフレームワーク。
operationSteps:
  - label: "Ability System Componentを付ける"
    note: "能力を扱うための、コンポーネントを、キャラクターへ付ける"
  - label: "属性(Attribute)を定義する"
    note: "体力・マナなどの、数値を、属性として持たせる"
  - label: "Gameplay Abilityを作る"
    note: "スキルの、処理を、アビリティとして作る"
  - label: "Gameplay Effectで効果を与える"
    note: "バフやダメージを、効果として、適用する"
  - label: "タグで条件を管理する"
    note: "状態や発動の条件を、Gameplay Tagsで管理する"
  - label: "アビリティを発動する"
    note: "入力などから、アビリティを発動する"
visual:
  edges:
    - from: input.発動
      id: e1
      to: asc.発動
    - from: asc.実行
      id: e2
      to: ability.実行
    - from: ability.効果
      id: e3
      to: cost.効果
    - from: ability.効果
      id: e3b
      to: damage.効果
    - from: cost.変更
      id: e4
      to: attrSelf.変更
    - from: damage.変更
      id: e4b
      to: attrEnemy.変更
    - from: tag.条件
      id: e5
      label: 発動条件
      to: ability.実行
  kind: nodes
  legend:
    - key: ready
      label: 用意できた
      mark: ○
      tone: green
    - key: blocked
      label: 条件で止まる
      mark: ×
      tone: pink
  nodes:
    - col: 0
      id: input
      label: 入力
      outputs:
        - 発動
      tag: INPUT
      row: 0
    - col: 1
      id: asc
      inputs:
        - 発動
      label: ASC
      outputs:
        - 実行
      tag: ASC
      row: 0
    - col: 1
      id: ability
      inputs:
        - 実行
      label: 火球アビリティ
      outputs:
        - 効果
      tag: ABILITY
      row: 1
    - col: 2
      id: cost
      inputs:
        - 効果
      label: コストEffect
      outputs:
        - 変更
      tag: EFFECT
      row: 0
    - col: 2
      id: damage
      inputs:
        - 効果
      label: ダメージEffect
      outputs:
        - 変更
      row: 1
      tag: EFFECT
    - col: 2
      id: attrSelf
      inputs:
        - 変更
      label: 自分の属性
      tag: VALUE
      row: 2
    - col: 2
      id: attrEnemy
      inputs:
        - 変更
      label: 相手の属性
      row: 3
      tag: VALUE
    - col: 0
      id: tag
      label: Gameplay Tag
      outputs:
        - 条件
      row: 1
      tag: CONDITION
  question: 火球アビリティを発動すると、体力とマナはどうなる?
  steps:
    - connect: []
      focus:
        - asc
      short: ASC
      show:
        - asc
      verdict: まずキャラクターにAbility System Componentを付ける
    - focus:
        - attrSelf
        - attrEnemy
      short: 属性
      show:
        - attrSelf
        - attrEnemy
      values:
        attrEnemy.変更: 体力100
        attrSelf.変更: マナ50
      verdict: 自分のマナ50と相手の体力100をAttributeとして持たせる
    - connect:
        - e1
        - e2
      focus:
        - ability
      short: アビリティ
      show:
        - input
        - ability
      verdict: 火球の処理をGameplay Abilityとして作る
    - connect:
        - e3
        - e3b
        - e4
        - e4b
      focus:
        - cost
        - damage
      short: 効果
      show:
        - cost
        - damage
      values:
        cost.効果: 自分にマナ-10
        damage.効果: 相手にダメージ30
      verdict: ○ コストEffectは自分へ、ダメージEffectは相手へ別々に適用する
    - connect:
        - e5
      focus:
        - tag
        - ability
      short: タグ条件
      show:
        - tag
      state:
        ability: blocked
      values:
        tag.条件: Status.Stunnedなら不可
      verdict: × スタン中タグがある間は火球を発動できない
    - flow:
        - e1
        - e2
        - e3
        - e3b
        - e4
        - e4b
      focus:
        - attrSelf
        - attrEnemy
      short: 発動
      state:
        ability: ready
      values:
        attrEnemy.変更: 体力70
        attrSelf.変更: マナ40
        tag.条件: スタンなし
      verdict: ○ 発動して自分のマナが50から40へ、相手の体力が100から70へ減る
  summary:
    columns:
      - 役割
    rows:
      - cells:
          - スキルの処理と発動条件
        label: Ability
      - cells:
          - ダメージ・回復・バフの変更
        label: Effect
      - cells:
          - 体力・マナなどの数値
        label: Attribute
      - cells:
          - スタン中などの状態と条件
        label: Tag
    title: GASの分担
tips:
  - 毒などの効果を重ねる前に、スタックの扱いを決めて2重適用で想定外のダメージにならないか確かめる
  - 小さな試作ではGASを入れず、スキルと効果の相互作用が増えてから導入を検討するとよい
  - シングルプレイでもサーバー権威の複雑さが残るため、発動処理がどちら側で動くか先に確かめる
---

## 概要

Gameplay Ability System(GAS)は、キャラクターのスキル(アビリティ)、ステータス(体力・攻撃力等)、それらに影響する効果(バフ・デバフ・状態異常)を、統一されたフレームワークで管理するUnreal Engine公式のシステム。RPGやアクションゲームのような、多数のスキル・ステータス相互作用を持つゲームで特に威力を発揮する。

## 基礎文法

GASの主な構成要素:

- **Attribute**: 体力・マナ・攻撃力といった数値ステータス
- **GameplayAbility**: スキルそのもの(発動条件、効果、クールダウン等)のロジック
- **GameplayEffect**: Attributeに対する変更(ダメージ、回復、バフ等)を表現するデータ
- **GameplayTag**: 状態(スタン中、無敵中等)をタグとして表現し、アビリティ同士の相互作用の条件判定に使う

## つまずきやすい点

- GASは非常に強力だが学習コストが高く、シンプルなプロトタイプ段階のゲームにいきなり導入すると、その複雑さ自体が開発速度のボトルネックになることがある。[コンテナオーケストレーション(Kubernetes)](/foundations/container-orchestration-basics)でも触れたように、規模に見合わないツールの導入は避けるべきという判断がここでも当てはまる
- GASは[Unity Netcode](/foundations/unity-netcode-basics)のようなマルチプレイヤー対応を前提に設計されており、シングルプレイヤーのゲームであっても、その分の複雑さ(サーバー権威の概念等)がついて回ることがある
- GameplayEffectの適用順序やスタック(重複適用)の扱いを正しく設計しないと、「毒のデバフが2重にかかって想定外のダメージが入る」といった、複雑な相互作用に起因するバグが発生しやすい

## 実装例(コード)

```cpp
// アビリティを発動する典型的な呼び出し例
AbilitySystemComponent->TryActivateAbilityByClass(FireballAbilityClass);
```
