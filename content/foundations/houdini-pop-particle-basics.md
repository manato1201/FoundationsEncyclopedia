---
name: POPパーティクルの基礎(Houdini)
category: DCC
subcategory: Houdini
summary: POPは、DOPの中で粒子を発生させ、寿命まで力を受けて動かすパーティクルシミュレーションの仕組み。
operationSteps:
  - label: POP Sourceで粒子を発生させる
    note: 発生位置と発生量、寿命の目安を決める。発生は時間とともに続く
  - label: POP Solverで時間更新する
    note: 前フレームの状態を引き継ぎ、位置と速度を更新し続ける
  - label: POP Forceで重力や風を加える
    note: 力のノードを重ねて、落下や流れの動きを作る
  - label: 寿命(ageとlife)で消滅させる
    note: 年齢が寿命を超えた粒子は消え、新しい粒子と世代交代する
  - label: 属性を確認してキャッシュする
    note: age・life・速度などの属性を確かめ、結果をキャッシュして固定する
visual:
  kind: timeline
  question: 生まれ続ける粒子は、寿命でどう入れ替わる?
  duration: 4
  tick: 1
  unit: 秒
  tracks:
    - { id: a, label: "粒子A", tone: blue }
    - { id: b, label: "粒子B", tone: green }
    - { id: c, label: "粒子C", tone: violet }
  spans:
    - { id: lifeA, from: 0, to: 2, label: "A 寿命2秒", track: a, tone: blue, hidden: true }
    - { id: lifeB, from: 1, to: 3, label: "B 寿命2秒", track: b, tone: green, hidden: true }
    - { id: lifeC, from: 2, to: 4, label: "C 寿命2秒", track: c, tone: violet, hidden: true }
  events:
    - { id: deathA, t: 2, label: "A消滅", track: a, hidden: true }
    - { id: deathB, t: 3, label: "B消滅", track: b, hidden: true }
  steps:
    - short: 発生を設定
      playhead: 0
      verdict: POP Sourceで発生量と寿命2秒を設定する。粒子は時間とともに生まれ続ける
    - short: 時間更新
      reveal: [lifeA]
      playhead: 0.5
      verdict: 粒子Aが生まれ、Solverが前フレームの状態を引き継いで動かし続ける
    - short: 力を加える
      reveal: [lifeB]
      focus: [lifeA, lifeB]
      playhead: 1.5
      verdict: 重力や風を受けながらAとBが同時に存在する。世代が重なって流れになる
    - short: 寿命で消滅
      reveal: [lifeC, deathA]
      playhead: 2
      verdict: Aは年齢が寿命2秒に達して消え、同じ頃にCが生まれる
    - short: 属性を確認
      reveal: [deathB]
      playhead: 3.5
      verdict: ○ ageとlifeの属性で生死が決まる。結果はキャッシュして固定する
  summary: POPは発生・力・寿命の循環。粒子は生まれては消え、世代交代で流れが続く。
tips:
  - 動きがフレームで変わるのは仕様なので、確認はキャッシュを取ってから行う
  - 発生量は秒あたりか一括かで意味が違うため、Sourceの設定項目を確かめる
  - 色や大きさはageとlifeの比で変えると、寿命に連動した変化が作れる
---

## 概要

**POP**は、HoudiniのDOP(シミュレーション環境)の中で粒子を扱う仕組み。**POP Source**で粒子を発生させ、**POP Solver**が前フレームの状態を引き継いで位置と速度を更新し、**POP Force**などの力で動きを付け、寿命に達した粒子を消す。火花・雨・煙の種など、大量の点の流れを表現する土台になる。

SOPで点を撒く[Scatter](/foundations/houdini-scatter-basics)と違い、POPの粒子は時間の中で状態を持ち続ける。そのため結果はフレーム依存であり、キャッシュを取って固定するのが通常の流れになる。

## 仕組み

| 要素 | 役割 |
| --- | --- |
| POP Source | 発生位置・発生量・寿命の目安を決める |
| POP Solver | 時間更新の中心。前フレームの状態を引き継ぐ |
| POP Force | 重力・風などの力を加える |
| age / life属性 | 粒子の年齢と寿命。生死と見た目の変化に使う |
| キャッシュ | シミュレーション結果をファイルに固定する |

## 具体例

噴水の水しぶきでは、発生源から毎秒一定量の粒子を生み、初速を上向きに与え、重力で落とし、寿命2秒で消す。上の図のように世代が重なることで、個々の粒子は消えても全体としては途切れない流れに見える。

## つまずきやすい点(よくある誤解)

- 静的な点群ではないため、フレームを戻すと再計算が走る。確認と受け渡しはキャッシュ前提で考える
- 発生量の設定は「毎秒の量」と「一括の量」で意味が違い、取り違えると本数が大きくずれる
- 寿命にばらつきを持たせないと、全粒子が同時に消えて不自然な区切りが見える
- サブステップ(1フレーム内の分割数)が少ないと、速い粒子が壁をすり抜けることがある

## 実装例(コード)

```vex
// POP Wrangle: 寿命の後半で赤くする
if (@age > @life * 0.8) {
    @Cd = set(1, 0, 0);
}
```

`@age`(年齢)と`@life`(寿命)はPOPの粒子が持つ属性で、色や大きさを寿命に連動させる定番の書き方になる。

## まとめ

POPは「発生・力・寿命」の循環で流れを作る。時間依存であることを前提に、属性で見た目を制御し、キャッシュで固定するのが基本の扱いになる。
