---
name: "Game InstanceとSubsystemの基礎"
category: ツール別
subcategory: "UnrealEngine"
summary: "ゲーム全体で1つの情報を持つGame Instanceと、機能を分けて持つSubsystem。"
operationSteps:
  - label: "残したい情報を決める"
    note: "レベルをまたいで、保持したい情報(プレイヤー名・進行状況など)を決める"
  - label: "Game Instanceに持たせる"
    note: "ゲームの開始から終了まで、1つだけ存在する、Game Instanceに情報を持たせる"
  - label: "機能ごとに分けたいときはSubsystemを使う"
    note: "決まった寿命を持つ、機能ごとの管理者を、Subsystemとして作る"
  - label: "どこからでも取得する"
    note: "World等の文脈があれば、ゲーム中のどこからでも、Game InstanceやSubsystemを取得できる"
  - label: "寿命を意識して選ぶ"
    note: "レベルごと、ゲーム全体など、必要な寿命に合う方を選ぶ"
visual:
  duration: 3
  events:
    - hidden: true
      id: change
      label: レベル切替
      t: 1.5
      track: gi
  kind: timeline
  question: レベルを変えたら、スコアとレベルの情報はどうなる?
  spans:
    - from: 0
      id: score
      label: スコア(全体で1つ)
      to: 3
      tone: green
      track: gisub
    - from: 0
      id: level1
      label: レベル1の情報
      to: 1.5
      tone: amber
      track: world
    - from: 1.5
      hidden: true
      id: level2
      label: レベル2の情報
      to: 3
      tone: pink
      track: world
  steps:
    - playhead: 0
      short: 残したい情報
      verdict: プレイヤー名や進行状況など、レベルをまたぐ情報を決める
    - focus:
        - gi
      playhead: 0.5
      short: Game Instanceへ
      verdict: Game Instanceは起動から終了まで1つだけ存在し、情報を保持する
    - focus:
        - score
      short: Subsystemに分ける
      verdict: スコアはScoreSubsystemに分けると、機能ごとの管理者になる
    - playhead: 1.5
      reveal:
        - change
      short: どこからでも取得
      verdict: World等の文脈があれば、ゲーム中のどこからでも取得できる
    - playhead: 3
      reveal:
        - level2
      short: 寿命で選ぶ
      verdict: ○ レベル切替でWorld側は作り直され、スコアは残る
  summary: 寿命で選ぶ。ゲーム全体ならGame Instance系、レベルごと等ならWorld Subsystem。
  tick: 1
  tracks:
    - id: gi
      label: Game Instance
      tone: blue
    - id: gisub
      label: GI Subsystem
      tone: cyan
    - id: world
      label: World Subsystem
      tone: amber
  unit: 場面
tips:
  - Game Instanceに何でも詰め込まず、機能ごとにSubsystemへ分けると見通しがよくなる
  - レベルが変わると消えてよい情報か残すべきかで、置き場所の寿命を確かめるとよい
  - 取得できないときは、そのSubsystemの寿命の範囲内で呼んでいるか確かめる
---

## 概要

**Game Instance**は、ゲームの起動から終了まで、**1つだけ存在する**オブジェクトで、レベルをまたいで情報を持てる。**Subsystem**は、**決まった寿命を持つ、機能ごとの管理者**で、Game Instanceなどに紐づいて自動で作られる。

## 基礎文法

| 仕組み | 寿命 |
| --- | --- |
| Game Instance | ゲームの起動から終了まで |
| Game Instance Subsystem | Game Instanceと同じ |
| World Subsystem | ワールド(レベル)と同じ |

## つまずきやすい点

- Game Instanceに何でも詰め込むと、膨らむ。機能ごとに、Subsystemへ分ける
- レベルが変わると消えてよい情報をGame Instanceに入れると、意図せず残ってしまう。寿命を確認して選ぶ
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```cpp
UCLASS()
class UScoreSubsystem : public UGameInstanceSubsystem
{
    GENERATED_BODY()
public:
    int32 Score = 0;  // ゲーム全体で、1つのスコアを持つ
};
```
