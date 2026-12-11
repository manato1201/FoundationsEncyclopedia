---
name: Sequencerの基礎
category: ツール別
subcategory: UnrealEngine
summary: カットシーンやカメラワークを時間軸上で編集する、Unreal Engineのノンリニアシネマティックツール。
operationSteps:
  - label: Sequenceアセットを作成する
    note: カットシーン全体のデータを保持するアセットを用意する
  - label: Trackを追加する
    note: カメラ・キャラクター・音声等、種類ごとのレーンを追加する
  - label: Clipを配置する
    note: 各Trackの上に、実際に再生する区間(アニメーション、カメラ切り替え等)を並べる
  - label: 再生して確認する
    note: タイムラインを動かしながら、演出のタイミングを調整する
visual:
  duration: 8
  kind: timeline
  question: カメラを切り替えるカットシーンは、時間軸でどうなる?
  spans:
    - from: 0
      hidden: true
      id: camA
      label: カメラA
      to: 3
      tone: cyan
      track: cut
    - from: 3
      hidden: true
      id: camB
      label: カメラB
      to: 8
      tone: violet
      track: cut
    - from: 0
      hidden: true
      id: walk
      label: 歩くアニメ
      to: 5
      tone: green
      track: char
    - from: 2
      hidden: true
      id: talk
      label: セリフ
      to: 6
      tone: amber
      track: audio
  steps:
    - playhead: 0
      short: アセット作成
      verdict: 8秒のカットシーンを持つSequenceアセットを作る
    - focus:
        - cut
        - char
        - audio
      short: Track追加
      verdict: Camera Cut・キャラクター・Audioの3レーンを用意する
    - focus:
        - camB
      playhead: 3
      reveal:
        - camA
        - camB
        - walk
        - talk
      short: Clip配置
      verdict: ○ 3秒でカメラAからBへ切り替わり、歩行とセリフが重なる
    - focus:
        - talk
        - camB
      playhead: 6
      short: 再生確認
      verdict: 6秒時点でセリフが終わり、カメラBの画が残る
  summary: TrackごとにClipを並べ、Camera Cutで画を切り替える。時間の重なりが演出になる。
  tick: 2
  tracks:
    - id: cut
      label: Camera Cut
      tone: cyan
    - id: char
      label: キャラクター
      tone: green
    - id: audio
      label: Audio
      tone: amber
  unit: 秒
tips:
  - 再生中にゲーム側が同じActorを書き換えていないか、制御の競合を確かめる
  - 構成が固まる前に細部を詰めず、長さとカットの骨格を先に決めるとよい
  - カットシーン中は入力を無効化するなど、Animation Blueprintとの競合を避ける
---

## 概要

Sequencerは、[UnityのTimelineの基礎](/foundations/unity-timeline-basics)と同様の目的を持つ、Unreal Engineのシネマティック(カットシーン)編集ツール。複数のActor(キャラクター、カメラ、ライト)の動きを、動画編集ソフトに近い操作感でタイムライン上に配置・編集する。

## 基礎文法

Sequencerの主な構成:

```
Sequence
  ├── Camera Cut Track(どのカメラをいつ使うか)
  ├── Character Track(キャラクターのアニメーション・位置)
  └── Audio Track(セリフ・BGM)
```

- 複数のカメラアングルを事前に用意し、Camera Cut Trackで切り替えタイミングを指定することで、映画のような編集が可能

## つまずきやすい点

- Sequencerで制御しているActorの位置や状態を、再生中に通常のゲームプレイロジックが同時に書き換えようとすると、[UnityのTimeline](/foundations/unity-timeline-basics)と同様に制御が競合し、意図しない挙動になることがある
- カットシーンの長さや構成を後から大きく変更すると、Sequencer上に配置した各Trackのタイミング調整を全てやり直す必要が生じることがある。ある程度シーンの構成が固まってから、細部の編集に着手するのが効率的
- Sequencerで再生するアニメーションと、通常のゲームプレイ中に使うAnimation Blueprintの制御が競合しないよう、カットシーン再生中はゲームプレイ入力を無効化するなどの制御が別途必要になることが多い

## 実装例(コード)

```cpp
// C++からSequencerの再生を制御する例
LevelSequenceActor->SequencePlayer->Play();
```
