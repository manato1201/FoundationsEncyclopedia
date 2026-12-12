---
name: "ビデオシーケンサーの基礎(Blender)"
category: DCC
subcategory: "Blender"
summary: "動画や画像を並べて、カットのつなぎや簡単な編集を、Blenderの中で行う。"
operationSteps:
  - label: "素材を読み込む"
    note: "動画・画像・音声を、シーケンサーへ追加する"
  - label: "時間軸に並べる"
    note: "素材を、トラックの上で、順に並べる"
  - label: "長さや位置を調整する"
    note: "切り詰めたり、位置を動かしたりして、つなぎを整える"
  - label: "エフェクトや音を足す"
    note: "切り替えの効果や、音声の調整を加える"
  - label: "動画として書き出す"
    note: "出力の設定をして、動画ファイルにレンダリングする"
visual:
  kind: timeline
  question: 素材を並べると、1本の動画はどう組み上がる?
  duration: 30
  tick: 5
  unit: 秒
  tracks:
    - id: v
      label: 映像
      tone: cyan
    - id: v2
      label: 映像(上のチャンネル)
      tone: blue
    - id: fx
      label: 切り替え効果(さらに上)
      tone: pink
    - id: a
      label: 音声
      tone: amber
  spans:
    - id: clip1
      from: 0
      to: 14
      label: クリップA
      track: v
      tone: cyan
      hidden: true
    - id: clip2
      from: 10
      to: 30
      label: クリップB(上の映像チャンネル)
      track: v2
      tone: blue
      hidden: true
    - id: bgm
      from: 0
      to: 30
      label: BGM
      track: a
      tone: amber
      hidden: true
    - id: fade
      from: 10
      to: 14
      label: 切り替え効果(クロス)
      track: fx
      tone: pink
      hidden: true
  steps:
    - short: 素材を読み込む
      playhead: 0
      verdict: 動画・画像・音声をシーケンサーへ追加する
    - short: 時間軸に並べる
      reveal:
        - clip1
        - clip2
      focus:
        - clip1
        - clip2
      verdict: クリップA(0〜14秒)とB(10〜30秒)を別チャンネルで重ね、つなぎ目を作る
    - short: 長さを調整
      playhead: 12
      focus:
        - clip2
      verdict: 切り詰めや位置の移動で、10〜14秒の重なりを整える
    - short: 効果と音
      reveal:
        - fade
        - bgm
      focus:
        - fade
        - bgm
      verdict: クリップ同士を重ね、その上のチャンネルに切り替え効果を付け、BGMを下のチャンネルに敷く
    - short: 書き出す
      playhead: 30
      verdict: ○ 出力形式・解像度・フレームレートを素材に合わせて、動画にレンダリングする
  summary: ストリップをチャンネルに並べ、つなぎと音を整えて書き出すのが基本の流れ。
tips:
  - 出力の解像度とフレームレートは、素材に合わせてからレンダリングすると崩れにくい。
  - 本格的な編集ソフトと機能が違うので、簡単なつなぎと音付けに用途を絞ると迷わない。
  - つなぎ目は再生して確かめ、切り詰め位置をフレーム単位で詰める。
---

## 概要

**ビデオシーケンサー**は、Blenderの中で、動画・画像・音声を**時間軸に並べて編集**する機能。レンダリングした映像を、つないだり、音を付けたりする、簡単な映像編集ができる。

## 基礎文法

| 要素 | 役割 |
| --- | --- |
| ストリップ | 並べる素材 |
| チャンネル | ストリップを置く段 |
| エフェクト | 切り替えや合成の効果 |

## つまずきやすい点

- 本格的な映像編集のソフトと、機能が違う。用途に応じて使い分ける
- 出力の設定(形式・解像度・フレームレート)を、素材に合わせる
- 操作の名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```text
# 操作の流れ(画面で行う)
素材を追加 → 並べる → 長さを調整 → 出力の設定 → レンダリング
```
