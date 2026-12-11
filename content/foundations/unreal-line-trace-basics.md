---
name: "ライントレースの基礎"
category: ツール別
subcategory: "UnrealEngine"
summary: "線を飛ばして、何に当たるかを調べる。視線の判定や、射撃に使う。"
operationSteps:
  - label: "始点と終点を決める"
    note: "線の始まりと終わりの位置を決める"
  - label: "トレースのチャンネルを選ぶ"
    note: "何に反応するかを、チャンネルで決める"
  - label: "Line Trace By Channelを実行する"
    note: "線を飛ばして、最初に当たったものを調べる"
  - label: "結果を受け取る"
    note: "当たったかどうかと、当たったActorや位置を、ヒット結果から取り出す"
  - label: "結果に応じて処理する"
    note: "当たった相手に、ダメージを与えるなどの処理を行う"
visual:
  directed: true
  edges:
    - from: self
      id: r1
      label: 前方
      to: wall
    - from: wall
      id: r2
      to: enemy
    - from: enemy
      id: r3
      label: '1000'
      to: end
  kind: graph
  legend:
    - key: ray
      label: トレース線
      mark: 線
      tone: cyan
    - key: hit
      label: 最初に当たる
      mark: 当
      tone: pink
    - key: ignore
      label: 無視する
      mark: 無
      tone: gray
  nodes:
    - id: self
      label: 自分
      x: 8
      'y': 50
    - id: wall
      label: 壁
      x: 45
      'y': 50
    - id: enemy
      label: 敵
      x: 78
      'y': 50
    - id: end
      label: 終点
      x: 95
      'y': 50
    - id: ground
      label: 地面
      x: 45
      'y': 88
  question: 前方1000へ線を飛ばすと、壁と敵のどちらに当たる?
  steps:
    - focus:
        - self
        - end
      nodes:
        end: ray
        self: ray
      notes:
        end: Start+前方×1000
        self: Start
      short: 始点終点
      verdict: 始点は自分の位置、終点は前方1000の位置にする
    - focus:
        - wall
      nodes:
        enemy: ray
        ground: ignore
        wall: ray
      notes:
        ground: 今回は対象外
        wall: Visibilityに反応
      short: チャンネル
      verdict: ECC_Visibilityで壁と敵に反応する設定を選ぶ
    - edges:
        r1: ray
      focus:
        - wall
      nodes:
        wall: hit
      short: 実行
      verdict: ○ 線は敵より先に壁へ当たり、そこで止まる
    - focus:
        - wall
        - enemy
      notes:
        enemy: 結果には出ない
        wall: Hit Actor=壁
      short: 結果
      verdict: ヒット結果は壁と当たった位置を返し、敵は返らない
    - focus:
        - wall
      nodes:
        enemy: ignore
      notes:
        enemy: ダメージなし
        wall: 着弾処理
      short: 処理
      verdict: × 壁が遮るため敵へダメージは入らず、壁側を処理する
  summary: ライントレースは最初に当たったものだけを返す。遮蔽物があると、その先には届かない。
tips:
  - 自分に当たる場合はActors to Ignoreへ自分を入れ、始点付近の誤判定を確かめる
  - 当たらないときは距離より先に、相手のコリジョンが選んだチャンネルへ反応するか確かめる
  - 終点までの長さを用途に合わせ、壁の先まで届く線になっていないか確かめるとよい
---

## 概要

**ライントレース**は、ある点から別の点へ**線を飛ばし**、何に当たるかを調べる機能。銃弾の命中判定、足元の地面の確認、視線の先にあるものの取得などに使う。

## 基礎文法

| 入力 | 意味 |
| --- | --- |
| Start / End | 線の始点と終点 |
| Trace Channel | 判定の種類 |
| Actors to Ignore | 無視する対象(自分など) |

## つまずきやすい点

- 自分自身に当たらないよう、無視する対象に、自分を入れる
- 当たる相手に、対応するコリジョンの設定がないと、当たらない
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```cpp
FHitResult Hit;
FVector Start = GetActorLocation();
FVector End = Start + GetActorForwardVector() * 1000.f;
if (GetWorld()->LineTraceSingleByChannel(Hit, Start, End, ECC_Visibility))
{
    UE_LOG(LogTemp, Log, TEXT("%s"), *Hit.GetActor()->GetName());
}
```
