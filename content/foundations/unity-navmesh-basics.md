---
name: NavMeshによる経路探索の基礎(Unity)
category: ツール別
subcategory: Unity
summary: 歩ける範囲を事前に計算して(ベイク)、NavMeshAgentに目的地を指定すると、障害物を避けて移動する。
operationSteps:
  - label: 歩ける範囲を決める
    note: 床や地形など、キャラクターが歩ける面を、ナビゲーションの対象にする
  - label: NavMeshをベイクする
    note: 歩ける範囲を、あらかじめ計算してデータにする(ベイク)
  - label: エージェントを設定する
    note: 動かしたいキャラクターに、NavMeshAgentを付ける。速度・大きさなどを設定する
  - label: 目的地を指定する
    note: スクリプトから、エージェントに目的地を指定する
  - label: 障害物を避けて移動する
    note: エージェントが、ベイクされた範囲の中で、経路を探して移動する
visual:
  cols:
    - '1'
    - '2'
    - '3'
    - '4'
    - '5'
    - '6'
    - '7'
    - '8'
    - '9'
    - '10'
  kind: grid
  legend:
    - key: wall
      label: 壁
      mark: 壁
      tone: gray
    - key: walk
      label: 歩ける範囲
      mark: 歩
      tone: cyan
    - key: path
      label: 経路
      mark: 路
      tone: green
    - key: agent
      label: エージェント
      mark: 敵
      tone: amber
  question: 歩ける範囲をベイクしておくと、目的地までの経路はどう決まる?
  rows:
    - '1'
    - '2'
    - '3'
    - '4'
    - '5'
    - '6'
  steps:
    - cells:
        1,4: wall
        2,4: wall
        3,4: wall
        4,4: wall
      short: 歩ける面
      values:
        2,1: 敵
        2,8: 目的地
      verdict: 床をナビゲーションの対象にし、壁の位置を決める
    - cells:
        0,0: walk
        0,1: walk
        0,2: walk
        0,3: walk
        0,4: walk
        0,5: walk
        0,6: walk
        0,7: walk
        0,8: walk
        0,9: walk
        1,0: walk
        1,1: walk
        1,2: walk
        1,3: walk
        1,5: walk
        1,6: walk
        1,7: walk
        1,8: walk
        1,9: walk
        2,0: walk
        2,1: agent
        2,2: walk
        2,3: walk
        2,5: walk
        2,6: walk
        2,7: walk
        2,8: walk
        2,9: walk
        3,0: walk
        3,1: walk
        3,2: walk
        3,3: walk
        3,5: walk
        3,6: walk
        3,7: walk
        3,8: walk
        3,9: walk
        4,0: walk
        4,1: walk
        4,2: walk
        4,3: walk
        4,5: walk
        4,6: walk
        4,7: walk
        4,8: walk
        4,9: walk
        5,0: walk
        5,1: walk
        5,2: walk
        5,3: walk
        5,4: walk
        5,5: walk
        5,6: walk
        5,7: walk
        5,8: walk
        5,9: walk
      short: ベイク
      verdict: ○ ベイクで壁を除いた歩ける範囲がデータになる
    - cells:
        2,1: agent
      focus:
        - 2,1
      short: エージェント
      verdict: 敵に NavMeshAgent を付け、大きさ(半径・高さ)をベイク設定に合わせ、速度はエージェント側で設定する
    - cells:
        0,3: path
        0,4: path
        0,5: path
        1,3: path
        1,5: path
        2,2: path
        2,3: path
        2,5: path
        2,6: path
        2,7: path
        2,8: path
      focus:
        - 2,8
      short: 目的地指定
      verdict: SetDestination で目的地を渡すと、壁を回る経路が引かれる
    - cells:
        2,1: walk
        2,8: agent
      focus:
        - 2,8
      short: 移動
      values:
        2,1: ''
        2,8: 敵
      verdict: ○ エージェントは歩ける範囲の中だけを通り、壁にぶつからず目的地へ着く
  summary: 経路探索はベイク済みの歩ける範囲の中で行われる。地形を変えたらベイクし直す。
tips:
  - 地形を編集したら NavMesh をベイクし直し、古い範囲のまま動いていないか確かめる
  - 狭い通路を通れないときは、エージェントの半径とベイク設定の大きさが合っているか確かめる
  - 動く障害物で経路ごと迂回させたい場合は NavMeshObstacle の Carve を有効にし、移動中の回避だけにならないか確かめる
---

## 概要

NavMesh(ナビゲーションメッシュ)は、キャラクターが**歩ける範囲を表したデータ**。あらかじめ計算(ベイク)しておくと、`NavMeshAgent`に目的地を渡すだけで、障害物を避ける経路を探して、移動してくれる。

## 基礎文法

| 要素            | 役割                                        |
| --------------- | ------------------------------------------- |
| NavMesh         | 歩ける範囲のデータ(ベイクして作る)          |
| NavMeshAgent    | NavMesh上を、目的地へ移動するコンポーネント |
| NavMeshObstacle | 動く障害物。Carve有効時は経路に穴を開けて迂回させる(無効時は近距離の回避のみ) |

## つまずきやすい点

- 地形を変えたら、NavMeshのベイクをやり直す。変更前のデータのままだと、実際の地形と食い違う
- エージェントの大きさ(半径・高さ)が、ベイクの設定と合っていないと、通れるはずの場所を通れないことがある
- 使うパッケージや、設定画面の場所は、Unityのバージョンで異なる場合がある。使っている版のドキュメントで確認する

## 実装例(コード)

```csharp
using UnityEngine;
using UnityEngine.AI;

public class MoveToTarget : MonoBehaviour
{
    [SerializeField] private Transform target;
    private NavMeshAgent agent;

    private void Start()
    {
        agent = GetComponent<NavMeshAgent>();
        agent.SetDestination(target.position);  // 障害物を避けて、目的地へ向かう
    }
}
```
