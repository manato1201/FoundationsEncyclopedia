---
name: "ライティング(ベイクとリアルタイム)の基礎(Unity)"
category: ツール別
subcategory: "Unity"
summary: "光の計算を事前に済ませるか(ベイク)、実行中に行うか(リアルタイム)を選ぶ。"
operationSteps:
  - label: "ライトのモードを選ぶ"
    note: "ライトごとに、Baked・Mixed・Realtimeのどれかを選ぶ"
  - label: "ベイクするオブジェクトを決める"
    note: "動かない背景などを、Contribute GIの静的として設定する"
  - label: "ライトマップをベイクする"
    note: "光の当たり方を、テクスチャ(ライトマップ)に焼き込む"
  - label: "動くものにはライトプローブを使う"
    note: "動く物体の照明は、ライトプローブで補う"
  - label: "見た目と負荷を確認する"
    note: "リアルタイムのライトは、数が増えると重くなる。実機で確認する"
visual:
  approx: true
  columns:
    - id: baked
      label: Baked
      tag: BAKED
      tone: green
      units:
        cols: 4
        count: 12
        label: ライトマップを読むだけ
    - id: mixed
      label: Mixed
      tag: MIXED
      tone: amber
      units:
        cols: 4
        count: 12
        label: 一部だけ毎フレーム
    - id: realtime
      label: Realtime
      tag: REALTIME
      tone: pink
      units:
        cols: 4
        count: 12
        label: 毎フレーム計算
  kind: compare
  question: 光の計算を事前に済ませるか、毎フレーム行うかで、実行時の重さはどうなる?
  steps:
    - cells:
        baked:
          lit: 2
          mark: good
          text: 事前計算のみ
        mixed:
          lit: 6
          mark: fair
          text: 一部を事前に
        realtime:
          lit: 12
          mark: poor
          text: 毎フレーム計算
      short: モード選択
      verdict: ライトごとに Baked・Mixed・Realtime を選ぶ。動く光は Realtime、固定の光は Baked が候補
    - cells:
        baked:
          lit: 2
          mark: good
          text: 背景が対象に入る
        mixed:
          lit: 6
          mark: fair
          text: 背景が対象に入る
        realtime:
          lit: 12
          mark: poor
          text: 静的設定は不要
      short: 静的設定
      verdict: 動かない背景を Contribute GI の静的にすると、Baked と Mixed の焼き込み対象になる
    - cells:
        baked:
          lit: 1
          mark: good
          text: 焼き込み完了
        mixed:
          lit: 4
          mark: fair
          text: 一部を焼き込み
        realtime:
          lit: 12
          mark: poor
          text: 焼き込みなし
      short: ベイク
      verdict: ○ ベイクで光の当たり方がライトマップに焼き込まれ、実行時は読むだけになる
    - cells:
        baked:
          lit: 2
          mark: fair
          text: △ 動く物はプローブ
        mixed:
          lit: 4
          mark: good
          text: 動く物にも当たる
        realtime:
          lit: 12
          mark: good
          text: 動きに追従する
      short: プローブ
      verdict: 動く物体にはベイクの光が当たらないので、ライトプローブで照明を補う
    - cells:
        baked:
          lit: 1
          mark: good
          text: 実行時は最軽量
        mixed:
          lit: 4
          mark: fair
          text: 中間の重さ
        realtime:
          lit: 12
          mark: poor
          text: 数が増えると重い
      short: 負荷確認
      verdict: × Realtime のライトが増えるほど重くなる。実機で見た目と負荷を確かめる
  summary:
    columns:
      - Baked
      - Mixed
      - Realtime
    rows:
      - cells:
          - ○ 軽い
          - △ 中間
          - × 重くなりやすい
        label: 実行時の負荷
      - cells:
          - × プローブで補う
          - ○ 当たる
          - ○ 追従する
        label: 動く物への追従
tips:
  - ベイク後にライトや背景を動かしたら、見た目のずれを疑う前にベイクし直したか確かめる
  - 大きなシーンでは設定を軽くして試し焼きし、見た目の方向を決めてから本番のベイクを回すとよい
  - 動くキャラクターが暗く浮くときは、ライトプローブの配置が移動範囲を覆っているか確かめる
---

## 概要

Unityのライティングでは、光の計算を**事前に済ませる(ベイク)**か、**実行中に行う(リアルタイム)**かを選べる。ベイクは実行時の負荷が軽いが、動くものには使えない。リアルタイムは、動きに追従するが、重くなりやすい。

## 基礎文法

| モード | 特徴 |
| --- | --- |
| Baked | 事前に計算。軽いが、動く物体には当たらない |
| Realtime | 毎フレーム計算。動きに追従するが、重い |
| Mixed | 一部を事前に、一部をリアルタイムで |

## つまずきやすい点

- ベイクしたあとで、ライトや背景を動かすと、ライトマップと食い違う。変更したら、ベイクし直す
- ベイクには時間がかかる。大きなシーンでは、設定を軽くして試す
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```text
# 画面で行う設定の流れ
ライトのモード → 背景を静的に設定 → ライトマップをベイク → ライトプローブを配置
```
