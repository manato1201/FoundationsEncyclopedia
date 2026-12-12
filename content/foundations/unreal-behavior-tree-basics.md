---
name: Behavior Treeの基礎(Unreal Engine)
category: ツール別
subcategory: UnrealEngine
summary: AIの行動を木の形で組む。Blackboardに状況を記録して、条件に応じて行動を選ぶ。
operationSteps:
  - label: AIControllerがAIを動かす
    note: AIキャラクターを操作する、専用のコントローラーが、Behavior Treeを実行する
  - label: Blackboardに状況を記録する
    note: 「敵が見えているか」「目的地はどこか」など、AIが判断に使う情報を、Blackboardに入れる
  - label: 木の上から順に評価する
    note: ルートから、左の枝から順に、実行できる行動を探していく
  - label: 条件に合う行動を実行する
    note: Selectorは、成功する枝を1つ選ぶ。Sequenceは、枝を順にすべて実行する
  - label: 状況が変わったら再評価する
    note: DecoratorのObserver AbortsをLower Priority/Bothにすると、Blackboardの変化で実行中の行動を中断して再評価する
visual:
  items:
    - id: root
      label: Selector(ルート)
      note: 成功する枝を1つ選ぶ
    - id: chase
      label: 'Sequence: 追跡'
      note: 'Decorator「敵が見える」付き／左が優先'
      parent: root
    - id: move
      label: 'Task: 敵へ移動'
      parent: chase
    - id: patrol
      label: 'Task: 巡回'
      parent: root
  kind: tree
  legend:
    - key: run
      label: 実行中
      mark: ▶
      tone: green
    - key: skip
      label: 条件で不成立
      mark: ×
      tone: gray
    - key: abort
      label: 中断
      mark: ■
      tone: pink
  mode: tree
  question: 敵が見えたら、巡回と追跡のどちらが選ばれる?
  steps:
    - short: 実行開始
      state:
        root: run
      values:
        root: 敵=なし
      verdict: AIControllerがBehavior Treeを実行し、ルートから評価が始まる
    - focus:
        - root
      short: 状況を記録
      values:
        root: 敵=なし / 目的地=A地点
      verdict: Blackboardに「敵が見えているか」「目的地」を記録する
    - run:
        - root
        - chase
      short: 左から評価
      state:
        chase: skip
      verdict: 左の追跡に付いたDecorator「敵が見える」が不成立なので、追跡は実行されない
    - run:
        - root
        - patrol
      short: 行動を実行
      state:
        chase: skip
        patrol: run
      verdict: Selectorは次の枝へ進み、巡回が実行される
    - run:
        - root
        - chase
        - move
      short: 再評価
      state:
        chase: run
        move: run
        patrol: abort
      values:
        root: 敵=見えた / 目的地=敵の位置
      verdict: ○ Observer Aborts=Lower Priority/Bothなら、Blackboardの変化で巡回を中断して追跡へ切り替わる
  summary: 左の枝ほど優先。Decoratorは枝に付く条件。Observer Abortsを設定するとBlackboardの変化で中断・再評価される。
  valueLabel: Blackboard
tips:
  - 優先したい行動は木の左に置き、順番が意図どおりか実行画面で確かめるとよい
  - 切り替わらないときはBlackboardの更新とDecoratorのObserver Abortsを確かめる
  - 判断が増えたら1つの木に詰め込まず、サブツリーに分けて読みやすくするとよい
---

## 概要

Behavior Treeは、Unreal Engineで、AIの行動を**木の形**で組む仕組み。状況(Blackboard)を見て、条件に合う行動を選ぶ。巡回する、敵を見つけたら追いかける、といった行動の切り替えを、整理して作れる。

## 基礎文法

| 要素             | 役割                                             |
| ---------------- | ------------------------------------------------ |
| Behavior Tree    | 行動を木で組んだもの                             |
| Blackboard       | AIが判断に使う情報の入れ物                       |
| Selector         | 子のうち、成功する1つを選ぶ                      |
| Sequence         | 子を順に、すべて実行する(途中で失敗すれば止まる) |
| Task / Decorator | 実際の行動 / 実行の条件                          |

## つまずきやすい点

- 左の枝ほど優先される。優先したい行動を、左に置く
- Blackboardの値を更新しないと条件が変わらない。また、実行中の行動を中断して切り替えるには、DecoratorのObserver AbortsをLower PriorityまたはBothにする必要がある（既定のNoneでは実行中のTaskが終わるまで切り替わらない）
- 複雑な判断を1つの木に詰め込むと、読みにくくなる。サブツリーに分ける

## 実装例(コード)

```cpp
// AIControllerで、Behavior Treeを実行する(アセットは、エディタで設定した参照)
void AMyAIController::OnPossess(APawn* InPawn)
{
    Super::OnPossess(InPawn);
    RunBehaviorTree(BehaviorTreeAsset);
}
```
