---
name: Timelineの基礎
category: ツール別
subcategory: Unity
summary: カットシーンや演出を、複数のトラックを時間軸上に並べて視覚的に編集できるUnityの機能。
operationSteps:
  - label: "Timelineアセットを作る"
    note: "演出を並べる、タイムラインを作る"
  - label: "トラックを追加する"
    note: "アニメーション・音・アクティベーションなどの、トラックを追加する"
  - label: "クリップを並べる"
    note: "時間軸の上に、クリップを置く"
  - label: "長さやつなぎを調整する"
    note: "クリップの長さや、重なりを調整する"
  - label: "再生して確認する"
    note: "再生して、演出の流れを確かめる"
visual:
  duration: 10
  kind: timeline
  question: アニメーション・音・表示の切り替えは、時間軸のどこで起きる?
  spans:
    - from: 0
      hidden: true
      id: walk
      label: 歩く
      to: 4
      tone: blue
      track: anim
    - from: 4
      hidden: true
      id: wave
      label: 手を振る
      to: 7
      tone: violet
      track: anim
    - from: 0
      hidden: true
      id: bgm
      label: BGM
      to: 10
      tone: amber
      track: audio
    - from: 4
      hidden: true
      id: voice
      label: セリフ
      to: 6
      tone: pink
      track: audio2
    - from: 7
      hidden: true
      id: door
      label: 扉を表示
      to: 10
      tone: green
      track: active
  steps:
    - playhead: 0
      short: アセット作成
      verdict: Timelineアセットを作る。まだトラックもクリップもない空の時間軸
    - focus:
        - anim
        - audio
        - audio2
        - active
      playhead: 0
      short: トラック追加
      verdict: アニメーション・音声(BGM用とセリフ用)・アクティベーションのレーン(トラック)を追加する
    - playhead: 0
      reveal:
        - walk
        - wave
        - bgm
        - voice
        - door
      short: クリップを並べる
      verdict: ○ 各トラックの上に再生区間(クリップ)を置くと、演出の流れが一目で見える
    - focus:
        - walk
        - wave
        - voice
      playhead: 4
      short: 長さとつなぎ
      verdict: 4秒で歩く→手を振るへつなぎ、別トラックのセリフをBGMに重ねる。同一トラックの重なりはブレンドになる。クリップ長と実データの長さがずれると途中で切れる
    - focus:
        - door
      playhead: 8
      short: 再生して確認
      verdict: 再生位置が進むと扉が表示される。再生中は対象の制御をTimelineに一任し、他スクリプトと競合させない
  summary: トラック(種類ごとのレーン)にクリップ(再生区間)を並べ、再生位置に沿って演出が進む。
  tick: 2
  tracks:
    - id: anim
      label: アニメーション
      tone: blue
    - id: audio
      label: 音声(BGM)
      tone: amber
    - id: audio2
      label: 音声(セリフ)
      tone: pink
    - id: active
      label: アクティベーション
      tone: green
  unit: 秒
tips:
  - 再生中に動きがおかしいときは、同じオブジェクトを別スクリプトが書き換えていないか確かめる
  - クリップが途中で切れたら、クリップの長さと実データの長さが合っているか確かめるとよい
  - トラックが増えて見通しが悪くなったら、グループ化か複数のTimelineへの分割を検討するとよい
---

## 概要

Timelineは、アニメーション・カメラの切り替え・音声再生といった複数の要素を、動画編集ソフトのようなタイムライン形式で視覚的に配置・編集できるUnityの機能。カットシーンやスクリプトイベントの演出を、コードだけで細かくタイミング調整するよりも直感的に組み立てられる。

## 基礎文法

Timelineを構成する主な要素:

- **Timeline Asset**: タイムライン全体のデータを保持するアセット
- **Track**: アニメーション、音声、アクティベーションなど、種類ごとのレーン
- **Clip**: 各トラック上に配置される、実際の再生区間

```csharp
// スクリプトからTimelineの再生を制御する例
PlayableDirector director = GetComponent<PlayableDirector>();
director.Play();

director.stopped += (playableDirector) =>
{
    Debug.Log("カットシーンが終了しました");
};
```

## つまずきやすい点

- Timelineで制御されているオブジェクトのTransform等を、再生中に別のスクリプト(通常のゲームプレイロジック)が同時に書き換えようとすると、Timeline側の制御と競合し、意図しない挙動になることがある。「Timeline再生中はそのオブジェクトの制御をTimelineに一任する」という設計上の切り分けが重要
- 複雑なカットシーンをTimelineに全て詰め込みすぎると、トラック数が増え、後から見返した際に全体の流れを把握しにくくなる。関連するクリップをグループ化する、複数のTimelineアセットに分割するといった整理が有効
- Timeline上のアニメーションクリップの長さと、実際のアニメーションデータの長さが一致していないと、意図しない位置でループしたり、途中で切れたりすることがある

## 実装例(コード)

```csharp
// Timelineの再生速度を動的に変更する例(スロー演出等)
director.playableGraph.GetRootPlayable(0).SetSpeed(0.5);
```
