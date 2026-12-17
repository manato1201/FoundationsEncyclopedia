---
name: Movie Render Queueの基礎(Unreal Engine)
category: ツール別
subcategory: UnrealEngine
summary: Movie Render Queueは、Level Sequenceをフレーム単位で確実に描画して連番画像や動画に書き出す仕組み。
operationSteps:
  - label: Level Sequenceを用意する
    note: カメラやキャラクターの動きを[Sequencer](/foundations/unreal-sequencer-basics)で組んでおく
  - label: Movie Render Queueにジョブを追加する
    note: 書き出したいシーケンスとマップをジョブとして登録する
  - label: 出力形式と解像度を設定する
    note: 連番画像か動画か、解像度と出力先フォルダを決める
  - label: ウォームアップとサンプリングを設定する
    note: 物理などを安定させる捨てフレームと、品質を上げるサンプル数を決める
  - label: レンダリングして結果を確認する
    note: フレーム数と出力ファイルがそろっているか、欠けがないか確かめる
visual:
  kind: timeline
  question: ウォームアップのフレームは、出力に含まれる?
  duration: 120
  tick: 20
  unit: フレーム
  tracks:
    - { id: seq, label: "シーケンス", tone: blue }
    - { id: out, label: "出力ファイル", tone: green }
  spans:
    - { id: warmup, from: 0, to: 20, label: "ウォームアップ20(捨てる)", track: seq, tone: amber, hidden: true }
    - { id: main, from: 20, to: 120, label: "本編100フレーム", track: seq, tone: blue, hidden: true }
    - { id: files, from: 20, to: 120, label: "連番画像100枚", track: out, tone: green, hidden: true }
  events:
    - { id: start, t: 20, label: "出力開始", track: out, hidden: true }
    - { id: done, t: 120, label: "完了", track: out, hidden: true }
  steps:
    - short: シーケンスを用意
      playhead: 20
      verdict: 本編100フレームのLevel Sequenceを用意する。まだ書き出しは始まらない
    - short: ジョブを追加
      reveal: [main]
      playhead: 20
      verdict: シーケンスをジョブとして登録する。対象マップも合わせて指定する
    - short: 出力を設定
      reveal: [files]
      focus: [files]
      verdict: 連番画像100枚として書き出す設定にする。解像度と出力先もここで決める
    - short: ウォームアップ設定
      reveal: [warmup]
      focus: [warmup]
      playhead: 0
      verdict: 本編の前に20フレーム分を空回しし、物理やエフェクトを安定させる
    - short: レンダリング
      reveal: [start, done]
      playhead: 120
      verdict: ○ ウォームアップ分は出力されず、本編100フレームだけがファイルになる
  summary: Movie Render Queueはフレーム単位で確実に描く書き出し専用の仕組み。捨てフレームは出力に含まれない。
tips:
  - 出力枚数が足りないときは、シーケンスの範囲とジョブ側の範囲指定の両方を確かめる
  - 冒頭の物理が暴れる場合は、ウォームアップのフレーム数を増やして安定させる
  - サンプル数を上げると品質は上がるが時間も増えるので、短い範囲で試してから本番にする
---

## 概要

**Movie Render Queue**は、[Sequencer](/foundations/unreal-sequencer-basics)で組んだLevel Sequenceを、映像として書き出すための仕組み。通常のゲーム再生を録画するのではなく、1フレームずつ確実に描画して連番画像や動画ファイルにするため、処理が重くてもフレームが欠けたり時間がずれたりしない。

その代わり、実時間より長くかかるのが前提になる。品質設定として、モーションブラーなどのためのサンプリングや、物理・エフェクトを安定させる**ウォームアップ**(捨てフレーム)を持つのが特徴である。

## 仕組み

| 要素 | 意味 |
| --- | --- |
| ジョブ | シーケンスとマップと設定の組。複数登録して順に書き出せる |
| 出力設定 | 連番画像か動画か、解像度、出力先フォルダ |
| ウォームアップ | 本編前に空回しするフレーム。出力には含まれない |
| サンプリング | 1フレーム分を複数サンプル(時間方向を含む)で描いて合成し、品質を上げる設定 |

## 具体例

100フレームのカットでは、冒頭で布や煙のシミュレーションが初期状態から暴れることがある。ウォームアップを20フレーム入れると、その分を空回ししてから本編の描画が始まるため、上の図のように出力は本編100枚のまま、冒頭の絵だけが安定する。

## つまずきやすい点(よくある誤解)

- ゲーム画面の録画ではないため、書き出し中は実時間で再生されず、時間も長くかかる
- ウォームアップのフレームは出力に含まれない。枚数が増えないのは仕様である
- サンプル数を上げると品質と引き換えに時間が大きく増える。まず短い範囲で試す
- 解像度や画質はプロジェクト設定とは別にジョブ側で上書きされるため、両方を確認する

## 実装例(コード)

```python
import unreal

# Movie Render Queueのキューを取得し、登録済みジョブ数を確認する
subsystem = unreal.get_editor_subsystem(unreal.MoviePipelineQueueSubsystem)
queue = subsystem.get_queue()
print("jobs:", len(queue.get_jobs()))
```

ジョブの追加や設定は通常エディタ画面から行い、Pythonは自動化や確認の補助に使う。

## まとめ

Movie Render Queueは「フレームを欠かさず描く」書き出し専用の仕組み。ウォームアップで冒頭を安定させ、サンプリングと時間の釣り合いを取って使う。
