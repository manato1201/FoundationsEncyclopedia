---
name: "Actorを生成する基礎(Spawn Actor)"
category: ツール別
subcategory: "UnrealEngine"
summary: "実行中に、新しいActorを世界へ出現させる。弾・敵・アイテムなどを出すときに使う。"
operationSteps:
  - label: "出すActorのクラスを決める"
    note: "弾・敵など、生成したいBlueprintのクラスを選ぶ"
  - label: "出す位置と向きを決める"
    note: "Transform(位置・回転・拡大)を決める"
  - label: "Spawn Actorを実行する"
    note: "クラスとTransformを渡して、生成する"
  - label: "生成したActorを受け取る"
    note: "戻り値の参照を使って、生成後の調整を行う(BeginPlay前に渡す初期値はDeferred Spawn等が要る)"
  - label: "不要になったら破棄する"
    note: "使い終わったら、Destroy Actorで消す"
visual:
  items:
    - id: bullet
      label: 弾Actor
    - id: enemy
      label: 敵Actor
  kind: zones
  legend:
    - key: ready
      label: 生成できる
      mark: 可
      tone: cyan
    - key: alive
      label: ワールドにいる
      mark: 在
      tone: green
    - key: gone
      label: 破棄済み
      mark: 消
      tone: gray
  question: 弾を生成して撃ち終えると、Actorはどうなる?
  steps:
    - place:
        bullet: class
        enemy: class
      short: クラス決定
      state:
        bullet: ready
        enemy: ready
      verdict: 生成する弾と敵のクラスを決める
      zoneFocus:
        - class
    - highlight:
        - bullet
      short: Transform
      verdict: 弾は銃口の位置・前方向きで出すと決める
      zoneFocus:
        - class
    - place:
        bullet: world
      short: Spawn実行
      state:
        bullet: alive
      verdict: ○ クラスとTransformを渡して弾がワールドへ出る
      zoneFocus:
        - world
    - highlight:
        - bullet
      short: 参照を受け取る
      verdict: 戻り値の参照で弾の速度などを生成後に調整する
      zoneFocus:
        - world
    - place:
        bullet: removed
      short: 破棄
      state:
        bullet: gone
      verdict: ○ 命中後にDestroy Actorで弾を消す
      zoneFocus:
        - removed
  summary: クラスとTransformを渡して生成し、参照で生成後の調整をし、不要になったら破棄する。
  zones:
    - id: class
      label: クラス定義
      note: 弾のBlueprint
    - id: world
      label: ワールド
      note: 実行中の世界
    - id: removed
      label: 破棄後
      note: Destroy Actor
tips:
  - 何も生成されないときは、クラスが空になっていないか最初に確かめる
  - 物体と重なる場所へ出す場合は、Collision Handlingの設定を確かめてから生成する
  - 生成した参照を保持し、初期設定と破棄の担当が曖昧にならないようにするとよい
---

## 概要

**Spawn Actor**は、ゲームの実行中に、**新しいActorを世界へ出現させる**機能。弾・敵・アイテムなどを、必要なときに出すために使う。出す位置や向きを、Transformで指定する。

## 基礎文法

| 入力 | 意味 |
| --- | --- |
| Class | 生成するActorの種類 |
| Transform | 位置・向き・大きさ |
| Collision Handling | ぶつかる場所に出すときの扱い |

## つまずきやすい点

- クラスが空のままだと、何も生成されない
- 出す場所が、ほかの物体と重なると、生成に失敗することがある。衝突時の扱いを設定する
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```cpp
FActorSpawnParameters Params;
GetWorld()->SpawnActor<AActor>(ProjectileClass, GetActorLocation(), GetActorRotation(), Params);
```
