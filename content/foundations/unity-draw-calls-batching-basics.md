---
name: "ドローコールとバッチングの基礎(Unity)"
category: ツール別
subcategory: "Unity"
summary: "描画の命令(ドローコール)の数を減らして、描画の負荷を下げる。"
operationSteps:
  - label: "ドローコールとは何かを知る"
    note: "CPUがGPUへ出す、描画の命令。数が多いと、CPUの負荷になる"
  - label: "Frame Debuggerで数を確認する"
    note: "どの描画が、どう呼ばれているかを、順に確認する"
  - label: "同じマテリアルをまとめる"
    note: "マテリアルを共通にすると、まとめて描画する準備ができる"
  - label: "バッチングの仕組みを使う"
    note: "回数を減らすGPUインスタンシング・静的バッチング等／1回あたりの準備を軽くするSRP Batcherを使う"
  - label: "測って効果を確認する"
    note: "変更の前後で、ドローコールの数と、フレーム時間を比べる"
visual:
  kind: bars
  approx: true
  question: 同じ岩を60個置いたら、描画の命令は何回出る?
  max: 60
  unit: 回
  scaleLabel: ドローコール数と1回で描く岩の数(目安)
  legend:
    - key: bad
      label: まとめられていない
      tone: pink
      mark: ×
    - key: good
      label: まとまっている
      tone: green
      mark: ✓
  bars:
    - id: calls
      label: ドローコール
      tone: amber
    - id: mats
      label: マテリアルの種類
      tone: blue
    - id: rocks
      label: 1回で描く岩
      tone: cyan
  steps:
    - short: 命令とは
      values:
        calls: 60
        mats: 60
        rocks: 1
      state:
        calls: bad
      focus:
        - calls
      verdict: 岩60個に別々のマテリアルだと、CPUからGPUへの命令も約60回
      labels:
        calls: 約60回
        mats: 60種類
        rocks: 1個
    - short: 数を確認
      values:
        calls: 60
        mats: 60
        rocks: 1
      focus:
        - calls
        - mats
      verdict: Frame Debuggerで、どの描画が何回呼ばれているか内訳を見る
      labels:
        calls: 約60回
        mats: 60種類
        rocks: 1個
    - short: 素材を共通化
      values:
        calls: 60
        mats: 1
        rocks: 1
      focus:
        - mats
      verdict: マテリアルを1種類に共通化し、まとめる準備ができた。回数はまだ減らない
      labels:
        calls: 約60回
        mats: 1種類
        rocks: 1個
    - short: 仕組みを使う
      values:
        calls: 1
        mats: 1
        rocks: 60
      state:
        calls: good
      focus:
        - calls
      verdict: ○ GPUインスタンシングなら、同じメッシュ60個を1回の命令で描ける
      labels:
        calls: 約1回
        mats: 1種類
        rocks: 60個
    - short: 測って確認
      values:
        calls: 1
        mats: 1
        rocks: 60
      verdict: 変更前後のドローコール数とフレーム時間を比べ、効果があったか確かめる
      labels:
        calls: 約1回
        mats: 1種類
        rocks: 60個
  summary: 命令の数はオブジェクト数ではなく、まとめられるかどうかで決まる。マテリアルの共通化が入口。
tips:
  - 遅いと感じたら、まずFrame Debuggerでドローコールの数と内訳を確かめる
  - マテリアルを少し変えるたびに複製するとまとめられなくなるので、共通化できないか確かめる
  - バッチングの条件はパイプラインで違うので、実際にまとまったかFrame Debuggerで確かめる
---

## 概要

**ドローコール**は、CPUがGPUへ出す、描画の命令。オブジェクトやマテリアルが多いほど増え、CPUの負荷になる。**バッチング**は、同じ設定のものを**まとめて描画**して、ドローコールを減らす方法。

## 基礎文法

| 方法 | 概要 |
| --- | --- |
| SRP Batcher | SRP(URP/HDRP)で、設定の切り替えを効率化する |
| GPUインスタンシング | 同じメッシュを、1回の命令でたくさん描く |
| 静的バッチング | 動かないものを、事前にまとめる |

## つまずきやすい点

- マテリアルを分けすぎると、まとめられず、ドローコールが増える
- バッチングの条件は、レンダーパイプラインや設定で違う。Frame Debuggerで、実際にまとまっているかを確認する
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```text
# 確認の流れ
Frame Debuggerを開く → ドローコールの数と内訳を見る → マテリアルや設定を見直す → 再計測
```
