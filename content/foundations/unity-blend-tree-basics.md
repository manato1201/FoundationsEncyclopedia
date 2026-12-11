---
name: "ブレンドツリーの基礎(Unity)"
category: ツール別
subcategory: "Unity"
summary: "速さなどの値に応じて、複数のアニメーションを滑らかに混ぜる。"
operationSteps:
  - label: "混ぜたい動きを用意する"
    note: "待機・歩く・走るなどの、アニメーションを用意する"
  - label: "パラメーターを決める"
    note: "Speedのような、混ぜ具合を決める数値のパラメーターを作る"
  - label: "ブレンドツリーを作る"
    note: "アニメーターの状態として、ブレンドツリーを作る"
  - label: "動きを値に割り当てる"
    note: "待機を0、歩きを0.5、走りを1、のように、値を対応させる"
  - label: "スクリプトから値を渡す"
    note: "動きの速さに応じて、パラメーターを変えると、滑らかに切り替わる"
visual:
  kind: bars
  question: Speedが0から1へ上がると、待機・歩き・走りはどう混ざる?
  max: 100
  unit: '%'
  scaleLabel: 混ざる割合
  legend:
    - key: main
      label: 一番強く出ている動き
      tone: green
      mark: ●
  bars:
    - id: idle
      label: 待機(Speed=0)
      tone: blue
    - id: walk
      label: 歩き(Speed=0.5)
      tone: cyan
    - id: run
      label: 走り(Speed=1)
      tone: amber
  steps:
    - short: 動きを用意
      values:
        idle: 100
        walk: 0
        run: 0
      state:
        idle: main
      focus:
        - idle
      verdict: 待機・歩き・走りの3クリップを用意する。Speed=0では待機が100%
    - short: パラメーター
      values:
        idle: 50
        walk: 50
        run: 0
      focus:
        - idle
        - walk
      verdict: 混ぜ具合を決めるSpeedを作る。0.25では待機と歩きが50%ずつ
    - short: ツリーを作る
      values:
        idle: 0
        walk: 100
        run: 0
      state:
        walk: main
      focus:
        - walk
      verdict: ブレンドツリーを状態として作る。Speed=0.5では歩きが100%
    - short: 値を割り当て
      values:
        idle: 0
        walk: 50
        run: 50
      focus:
        - walk
        - run
      verdict: 待機0・歩き0.5・走り1と割り当てる。0.75では歩きと走りが50%ずつ
    - short: 値を渡す
      values:
        idle: 0
        walk: 0
        run: 100
      state:
        run: main
      focus:
        - run
      verdict: ○ SetFloat("Speed", 1)で走り100%。切り替えではなく割合が滑らかに移る
  summary: パラメーターの値に応じて、隣り合うクリップの割合が入れ替わる。段の境目では半分ずつ混ざる。
tips:
  - 足が滑って見えるときは、クリップ同士の歩幅と足の位置がそろっているか確かめる
  - 反応しないときは、パラメーター名がスクリプトとアニメーターで一致しているか確かめる
  - 前後左右の移動は、1Dではなく2Dブレンドツリーで2つの値を混ぜるとよい
---

## 概要

**ブレンドツリー**は、パラメーターの値に応じて、**複数のアニメーションを混ぜ合わせる**仕組み。速さに応じて、待機から歩き、走りへと、滑らかに移り変わる動きを作れる。

## 基礎文法

| 種類 | 用途 |
| --- | --- |
| 1D | 1つの値で混ぜる(速さなど) |
| 2D | 2つの値で混ぜる(前後左右の移動など) |

## つまずきやすい点

- 動きの歩幅や足の位置がそろっていないと、混ぜたときに滑って見える
- パラメーターの名前が、スクリプトとアニメーターで一致していないと、反応しない
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```csharp
using UnityEngine;

public class MoveAnimation : MonoBehaviour
{
    [SerializeField] private Animator animator;

    public void SetSpeed(float speed)
    {
        animator.SetFloat("Speed", speed);  // ブレンドツリーのパラメーター
    }
}
```
