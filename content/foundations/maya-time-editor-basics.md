---
name: "タイムエディタの基礎(Maya)"
category: DCC
subcategory: "Maya"
summary: "タイムエディタは、アニメーションをクリップとして並べ・重ねて、編集する機能。"
operationSteps:
  - label: "アニメーションをクリップにする"
    note: "キーを打ったアニメーションを、まとまり(クリップ)として扱う"
  - label: "トラックに並べる"
    note: "クリップを、時間軸のトラックに並べる"
  - label: "クリップの長さや位置を調整する"
    note: "開始位置をずらす、速さを変える、といった編集をする"
  - label: "クリップを重ねてブレンドする"
    note: "つなぎ目を重ねて、動きを滑らかにつなぐ"
  - label: "再生して確認する"
    note: "全体を再生して、つなぎ目の動きを確かめる"
visual:
  kind: timeline
  question: 歩く動きと走る動きは、どうつながる?
  duration: 72
  unit: フレーム
  tick: 12
  tracks:
    - id: main
      label: トラック1
    - id: blend
      label: ブレンド
  spans:
    - id: walk
      from: 0
      to: 36
      label: 歩くクリップ
      track: main
      tone: cyan
      hidden: true
    - id: run
      from: 48
      to: 72
      label: 走るクリップ
      track: main
      tone: amber
      hidden: true
    - id: mix
      from: 30
      to: 54
      label: 重ねてブレンド
      track: blend
      tone: violet
      hidden: true
  steps:
    - short: クリップ化
      reveal:
        - walk
      playhead: 0
      verdict: 歩くアニメーションを36フレームのクリップにする
    - short: トラックに並べる
      reveal:
        - run
      playhead: 48
      verdict: 走るクリップを後ろに並べるが、間に隙間がある
    - short: 位置を調整
      playhead: 36
      focus:
        - run
      verdict: 開始位置をずらし、速さも調整できる
    - short: 重ねてブレンド
      reveal:
        - mix
      playhead: 42
      focus:
        - mix
      verdict: ○ 30〜54フレームで重ね、動きを滑らかにつなぐ
    - short: 再生して確認
      playhead: 72
      verdict: ○ 全体を再生し、つなぎ目の不自然さがないか確かめる
  summary: クリップを並べ、重なりでブレンドすることで、別々の動きを1つの流れにできる。
tips:
  - つなぎ目は開始と終了のポーズ差が小さい位置で重ねると自然になる
  - 元のアニメーションを直したら、クリップへ反映されるか確かめるとよい
  - ブレンドの重なりは短すぎず長すぎず、再生で確かめながら調整するとよい
---

## 概要

**タイムエディタ**は、アニメーションを**クリップ**(動きのまとまり)として扱い、トラックの上で並べ替えたり、重ねたりして編集する機能。歩く・走るなどの動きを、つないで作るときに便利。

## 基礎文法

| 要素 | 役割 |
| --- | --- |
| クリップ | アニメーションのまとまり |
| トラック | クリップを並べる段 |
| ブレンド | クリップの重なりで、動きをつなぐ |

## つまずきやすい点

- クリップの開始と終了で、キャラクターのポーズが大きく違うと、つなぎ目で不自然に動く
- 元のアニメーションを直すと、クリップにも反映される場合がある。更新の関係を確認する
- 操作の名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```text
# 操作の流れ(画面で行う)
アニメーションをクリップにする → トラックに並べる → 長さ・位置を調整する → ブレンドする
```
