---
name: "アニメーションイベントの基礎(Unity)"
category: ツール別
subcategory: "Unity"
summary: "アニメーションの途中の時点で、スクリプトの関数を呼び出して、動きと処理を同期させる。"
operationSteps:
  - label: "呼び出したい関数を用意する"
    note: "スクリプトに、呼ばれる関数を用意する"
  - label: "アニメーションクリップを開く"
    note: "処理を呼びたい動きの、クリップを開く"
  - label: "時間にイベントを追加する"
    note: "呼び出したい時点に、イベントを追加し、関数名を指定する"
  - label: "再生して確認する"
    note: "動きがその時点に達したとき、関数が呼ばれる"
  - label: "引数が必要なら設定する"
    note: "数値や文字列などを、1つ渡せる"
visual:
  kind: timeline
  question: 歩くアニメーションの足が着いた瞬間に、足音はどう鳴る?
  duration: 1
  tick: 0.25
  unit: 秒
  tracks:
    - id: clip
      label: 歩きクリップ
      tone: blue
    - id: fn
      label: スクリプトの関数
      tone: green
  spans:
    - id: walk
      from: 0
      to: 1
      label: 1周期の歩き(左足→右足)
      track: clip
      tone: blue
  events:
    - id: stepL
      t: 0.25
      label: OnFootstep(左)
      track: clip
      hidden: true
    - id: stepR
      t: 0.75
      label: OnFootstep(右)
      track: clip
      hidden: true
    - id: callL
      t: 0.25
      label: 足音を鳴らす
      track: fn
      hidden: true
    - id: callR
      t: 0.75
      label: 足音を鳴らす
      track: fn
      hidden: true
  steps:
    - short: 関数を用意
      playhead: 0
      verdict: アニメーターと同じオブジェクトのスクリプトに、publicなOnFootstepを用意する
    - short: クリップを開く
      playhead: 0
      focus:
        - walk
      verdict: 歩きクリップを開く。左足の着地は0.25秒、右足は0.75秒の位置
    - short: イベント追加
      reveal:
        - stepL
        - stepR
      focus:
        - stepL
        - stepR
      playhead: 0.25
      verdict: 着地の時刻にイベントを追加し、関数名OnFootstepを指定する
    - short: 再生して確認
      reveal:
        - callL
        - callR
      focus:
        - callL
      playhead: 0.75
      verdict: ○ 再生が0.25秒と0.75秒に達するたび、関数が呼ばれて足音が鳴る
    - short: 引数を設定
      playhead: 0.25
      focus:
        - stepL
      verdict: 引数を1つ渡せる。関数側もOnFootstep(int)のように引数を受ける形に変え、左は0、右は1のように渡せば、同じ関数で左右を区別できる
  summary: クリップの時刻に印を付け、再生がそこへ達した瞬間に関数を呼ぶ。動きと処理の同期はこの印で取る。
tips:
  - 関数名を変えたら、クリップ側のイベント指定も合わせて直さないとエラーになるので検索して確かめる
  - 呼ばれないときは、関数がアニメーターと同じオブジェクトのスクリプトにあるか最初に確かめる
  - 左右で処理を分けたいときは、関数を増やすより引数1つで区別すると管理が楽になる
---

## 概要

**アニメーションイベント**は、アニメーションクリップの**特定の時点**で、スクリプトの関数を呼び出す機能。攻撃のアニメーションの、振り下ろした瞬間にダメージを与える、足が着いた瞬間に足音を鳴らす、といった同期に使う。

## 基礎文法

| 要素 | 役割 |
| --- | --- |
| イベント | クリップの特定の時刻に付ける印 |
| 関数名 | 呼び出すスクリプトの関数 |

## つまずきやすい点

- 呼び出される関数は、アニメーターと同じオブジェクトのスクリプトにある必要がある
- 関数名を変更すると、イベントの指定が合わなくなり、エラーになる
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```csharp
using UnityEngine;

public class FootSteps : MonoBehaviour
{
    // アニメーションイベントから呼ばれる
    public void OnFootstep()
    {
        Debug.Log("足音を鳴らす");
    }
}
```
