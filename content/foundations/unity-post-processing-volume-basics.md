---
name: "ポストプロセスのVolumeの基礎(Unity)"
category: ツール別
subcategory: "Unity"
summary: "Volumeで、画面全体に、色調整やブルームなどの効果をかける。"
operationSteps:
  - label: "Volumeを作る"
    note: "効果をかける範囲を決める、Volumeをシーンに置く"
  - label: "Volume Profileを用意する"
    note: "効果の設定を持つ、プロファイルを作って割り当てる"
  - label: "効果を追加する"
    note: "ブルーム・色調整・ビネットなどを、プロファイルへ追加する"
  - label: "グローバルかローカルかを決める"
    note: "シーン全体にかけるか、範囲内(Blend Distance分は手前から徐々に)にするかを決める"
  - label: "見た目を確認して調整する"
    note: "強さを調整して、やりすぎにならないようにする"
visual:
  columns:
    - id: none
      label: 効果なし
      tag: NONE
      tone: gray
      units:
        cols: 4
        count: 12
        label: 素のレンダリング
    - id: global
      label: Global Volume
      tag: GLOBAL
      tone: violet
      units:
        cols: 4
        count: 12
        label: 画面全体に効果
    - id: local
      label: Local Volume
      tag: LOCAL
      tone: cyan
      units:
        cols: 4
        count: 12
        label: 範囲内だけ効果
  kind: compare
  question: Volumeを全体にかけるか範囲内だけにするかで、画面はどう変わる?
  steps:
    - cells:
        global:
          lit: 0
          text: 未設定
        local:
          lit: 0
          text: 未設定
        none:
          lit: 12
          text: 素の画面
      short: Volume作成
      verdict: Volume をシーンに置く。まだプロファイルが無いので画面は素のまま
    - cells:
        global:
          lit: 3
          text: 器ができた
        local:
          lit: 3
          text: 器ができた
        none:
          lit: 12
          text: 素の画面
      short: プロファイル
      verdict: Volume Profile を割り当てると、効果の設定を持つ器ができる
    - cells:
        global:
          lit: 12
          mark: good
          text: 全体ににじむ
        local:
          lit: 6
          mark: good
          text: 範囲内だけにじむ
        none:
          lit: 12
          mark: fair
          text: △ 光のにじみなし
      short: 効果追加
      verdict: ブルーム・色調整・ビネットをプロファイルへ追加する
    - cells:
        global:
          lit: 12
          mark: good
          text: どこでも同じ見た目
        local:
          lit: 6
          mark: good
          text: 場所で雰囲気が変わる
        none:
          lit: 12
          text: 素の画面
      short: 全体か範囲か
      verdict: ○ Global は常時、Local は範囲内(Blend Distance分は手前から徐々に)効く
    - cells:
        global:
          lit: 9
          mark: fair
          text: △ 強すぎ注意
        local:
          lit: 5
          mark: good
          text: 範囲内だけ控えめ
        none:
          lit: 12
          text: 素の画面
      short: 強さ調整
      verdict: × 効果を重ねすぎると見にくくなる。控えめな強さから調整する
  summary: Volume は範囲、Profile は効果の設定。全体か範囲内かで使い分ける。
tips:
  - 効果は控えめな強さから足し、重ねるたびに画面が見にくくなっていないか確かめる
  - 使える効果はレンダーパイプラインで違うので、URPかHDRPかを先に確かめてから探すとよい
  - Local Volume の境界は Blend Distance で調整し、カメラを動かして急に切り替わらないか確かめる
---

## 概要

**ポストプロセス**は、レンダリングした画像全体に、**あとから効果をかける**処理。ブルーム(光のにじみ)、色調整、ビネット(周辺の暗さ)などがある。**Volume**に、効果の設定を持たせ、シーン全体や、特定の範囲にかける。

## 基礎文法

| 要素 | 役割 |
| --- | --- |
| Volume | 効果をかける範囲 |
| Volume Profile | 効果の設定をまとめたもの |
| Global / Local | 全体にかける / 範囲内だけにかける |

## つまずきやすい点

- 効果を重ねすぎると、画面が見にくくなる。控えめな強さから試す
- 使えるパッケージや設定の場所は、レンダーパイプライン(URP/HDRPなど)で違う
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```text
# 設定の流れ
Volumeを作る → プロファイルを割り当てる → 効果を追加 → 強さを調整
```
