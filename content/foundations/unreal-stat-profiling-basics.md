---
name: "statコマンドによる計測の基礎"
category: ツール別
subcategory: "UnrealEngine"
summary: "statコマンドで、フレーム時間や描画の負荷を、画面に表示して調べる。"
operationSteps:
  - label: "重いと感じる場面を再現する"
    note: "遅くなる操作や場所を、再現する"
  - label: "コンソールを開く"
    note: "コンソールを開いて、statコマンドを入力する"
  - label: "フレーム時間を見る"
    note: "stat fpsやstat unitで、フレームにかかった時間を確認する"
  - label: "どこが重いかを絞る"
    note: "Game・Draw・GPU・RHITなど表示項目のうち、どれが長いかを見る"
  - label: "詳しい計測へ進む"
    note: "必要なら、より詳しいプロファイラーを使い、原因を特定する"
visual:
  approx: 数値は計測例
  bars:
    - id: game
      label: Game Thread
      tone: cyan
    - id: draw
      label: Draw Thread
      tone: violet
    - id: gpu
      label: GPU
      tone: amber
  kind: bars
  legend:
    - key: bottleneck
      label: 一番長い
      mark: 重
      tone: pink
    - key: ok
      label: 余裕がある
      mark: 余
      tone: green
  max: 20
  question: stat unitで一番長いのは、どこになる?
  scaleLabel: 1フレームの処理時間(例)
  steps:
    - labels:
        draw: 未計測
        game: 未計測
        gpu: 未計測
      short: 再現
      values:
        draw: 0
        game: 0
        gpu: 0
      verdict: 重いと感じる場面をまず再現する
    - focus:
        - game
      short: コンソール
      verdict: コンソールを開いてstatコマンドを打てる状態にする
    - focus:
        - gpu
      labels:
        draw: 4ms
        game: 6ms
        gpu: 14ms
      short: フレーム時間
      values:
        draw: 4
        game: 6
        gpu: 14
      verdict: stat unitでGPU14msが一番長いと分かる
    - focus:
        - gpu
      short: 絞る
      state:
        draw: ok
        game: ok
        gpu: bottleneck
      verdict: × Game6msを直しても、GPU14msが残れば速くならない
    - focus:
        - gpu
      labels:
        gpu: 9msへ改善
      short: 詳しい計測
      state:
        gpu: ok
      values:
        gpu: 9
      verdict: ○ stat gpuで内訳を見て直し、GPUが14msから9msへ減る
  summary: Game・Draw・GPUなど表示項目のうち一番長いものが律速になりやすい。RHIT等も含めて見る。
  unit: ms
tips:
  - 短い項目を直す前に、stat unitで一番長いのがGame・Draw・GPU・RHITのどれか確かめる
  - エディタの数値で決めず、パッケージした実機でも同じ場面を測るとよい
  - 原因を絞れたらstat gpuなど詳しい表示へ進み、内訳の大きい項目から確かめる
---

## 概要

Unreal Engineでは、**statコマンド**で、パフォーマンスの情報を、画面上に表示できる。**stat fps**はフレームレート、**stat unit**は、ゲーム・描画・GPUごとの処理時間を示す。重さの原因が、**どこにあるか**を絞り込むための、最初の手段になる。

## 基礎文法

| コマンド | 表示するもの |
| --- | --- |
| stat fps | フレームレート |
| stat unit | ゲーム・描画・GPUの時間 |
| stat gpu | GPUの処理の内訳 |

## つまずきやすい点

- エディターでの計測は、パッケージした実機と違う。最終的には、ビルドして実機で確認する
- どこが最も長いかを見て、そこから直す。短いところを直しても、全体は速くならない
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```text
# コンソールで入力
stat fps
stat unit
stat gpu
```
