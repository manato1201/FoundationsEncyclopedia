---
name: "Visual Effect Graphの基礎(Unity)"
category: ツール別
subcategory: "Unity"
summary: "ノードをつないで、GPUで多数のパーティクルを動かすエフェクトを作る。"
operationSteps:
  - label: "Visual Effect Graphを作る"
    note: "エフェクトの設定を持つアセットを作る"
  - label: "粒の発生を設定する"
    note: "どのくらいの数を、どのように出すかを設定する"
  - label: "初期の状態を決める"
    note: "粒が生まれるときの、位置・速さ・寿命を設定する"
  - label: "時間による変化を加える"
    note: "動きや色の変化を、ノードで追加する"
  - label: "シーンで再生する"
    note: "Visual Effectのコンポーネントで再生して、見た目を確認する"
visual:
  edges:
    - from: spawn.発生イベント
      id: e1
      to: init.発生イベント
    - from: init.粒
      id: e2
      to: update.粒
    - from: update.粒
      id: e3
      to: output.粒
  kind: nodes
  legend:
    - key: done
      label: 流れがつながった
      mark: ✓
      tone: green
  nodes:
    - col: 0
      id: spawn
      label: Spawn
      outputs:
        - 発生イベント
      tag: SPAWN
      tone: amber
    - col: 1
      id: init
      inputs:
        - 発生イベント
      label: Initialize
      outputs:
        - 粒
      tag: INIT
      tone: blue
    - col: 2
      id: update
      inputs:
        - 粒
      label: Update
      outputs:
        - 粒
      tag: UPDATE
      tone: violet
    - col: 3
      id: output
      inputs:
        - 粒
      label: Output
      tag: OUTPUT
      tone: pink
  question: 粒は、どのブロックを通って画面に描かれる?
  steps:
    - short: グラフを作る
      show:
        - spawn
      values:
        spawn.発生イベント: 0個分
      verdict: Visual Effect Graphのアセットを作る。まだ粒は生まれていない
    - connect:
        - e1
      flow:
        - e1
      short: 発生を設定
      show:
        - init
      values:
        spawn.発生イベント: 毎秒1000個分
      verdict: Spawnで発生イベント（いつ・いくつ出すか）を決める。GPUで数万〜数百万の粒を扱える
    - connect:
        - e2
      flow:
        - e2
      short: 初期状態
      show:
        - update
      values:
        init.粒: 位置・速さ・寿命
      verdict: Initializeで粒が生成され、生まれたときの位置・速さ・寿命が決まる
    - connect:
        - e3
      flow:
        - e3
      short: 時間の変化
      show:
        - output
      values:
        update.粒: 毎フレーム移動・色変化
      verdict: Updateで毎フレームの動きや色の変化をノードで追加する
    - flow:
        - e1
        - e2
        - e3
      focus:
        - output
      short: シーンで再生
      state:
        init: done
        output: done
        spawn: done
        update: done
      verdict: ○ Outputまでつながると描画される。Visual Effectコンポーネントで再生して見た目を確認する
  summary: Spawnの発生イベントを受けてInitializeで粒が生まれ、Update→Outputと流れてGPUで大量のパーティクルを動かす。対応パイプラインと端末を確認する。
tips:
  - 動かないときは、対応するレンダーパイプライン(URPやHDRP)かどうかを最初に確かめる
  - 対象の端末や古い機材で動くかは、早い段階で実機で確かめるとよい
  - 再生のきっかけは、SendEventでグラフ側のイベントを送る形にしておくと制御しやすい
---

## 概要

**Visual Effect Graph**は、**ノードをつないで**、GPUで大量のパーティクルを動かす、エフェクト作成の仕組み。数万〜数百万の粒を扱える。従来のParticle Systemより、大規模な表現に向く。

## 基礎文法

| ブロック | 役割 |
| --- | --- |
| Spawn | 発生イベントを出す(いつ・いくつ出すか) |
| Initialize | 粒を生成し、生まれたときの状態を決める |
| Update | 毎フレームの動き |
| Output | 描画のしかた |

## つまずきやすい点

- 使えるのは、対応するレンダーパイプライン(URPやHDRP)に限られる場合がある。使う版で確認する
- 対応していない端末や、古い機材では、動かない場合がある。対象の機材で確認する
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```csharp
using UnityEngine;
using UnityEngine.VFX;

public class PlayEffect : MonoBehaviour
{
    [SerializeField] private VisualEffect effect;

    public void Burst()
    {
        effect.SendEvent("OnPlay");  // グラフ側で定義したイベントを送る
    }
}
```
