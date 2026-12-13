---
name: ロールバック方式のネットワーク同期の基礎
category: Framework
subcategory: ゲームエンジン基盤
summary: 相手の入力を予測して先に進め、実際の入力が届いたら巻き戻して再計算することで、遅延を感じにくくする同期方式。
operationSteps:
- label: 入力を予測する
  note: 相手の入力が届く前に、直前の入力の繰り返しなどで予測する
- label: 予測で先に進める
  note: 自分の入力と予測した相手の入力でゲームを進める
- label: 実際の入力が届く
  note: 遅れて届いた相手の本当の入力を受け取る
- label: 巻き戻して再計算する
  note: 予測が外れた時点まで戻り、正しい入力で計算し直す
- label: 結果を表示する
  note: 再計算した結果を表示し、予測との差を目立たせない
visual:
  kind: timeline
  question: "相手の入力が遅れて届いても、なぜ固まらない?"
  approx: "フレーム番号は例"
  duration: 5
  unit: "フレーム"
  tick: 1
  tracks:
    - { id: pred, label: "相手入力(予測)", tone: amber }
    - { id: real, label: "相手入力(確定)", tone: green }
    - { id: view, label: "表示", tone: blue }
  spans:
    - { id: predspan, track: pred, from: 2, to: 4, label: "予測で先に進む", tone: amber, hidden: true }
    - { id: realspan, track: real, from: 2, to: 5, label: "本物の入力", tone: green, hidden: true }
    - { id: viewspan, track: view, from: 0, to: 5, label: "止まらず表示", tone: blue, hidden: true }
  events:
    - { id: arrive, t: 4, label: "実際の入力が届く", track: real, hidden: true }
    - { id: rewind, t: 2, label: "ここへ巻き戻す", track: view, hidden: true }
  steps:
    - short: "予測する"
      playhead: 2
      keys: { pred: [{ t: 2, label: "予測" }] }
      verdict: "相手の入力がまだ届かないので、直前の入力が続くと予測する"
    - short: "先に進める"
      playhead: 4
      reveal: [predspan, viewspan]
      focus: [predspan, viewspan]
      verdict: "予測を使って2フレーム先まで進め、表示を止めない"
    - short: "本物が届く"
      playhead: 4
      reveal: [realspan, arrive]
      focus: [arrive, realspan]
      verdict: "遅れて実際の入力が届く。予測と合っていれば何もしない"
    - short: "巻き戻す"
      playhead: 2
      reveal: [rewind]
      focus: [rewind]
      verdict: "状態を予測の時点へ戻し、正しい入力で計算し直す"
    - short: "表示する"
      playhead: 5
      focus: [viewspan, realspan]
      verdict: "○ 再計算した結果を表示する。差が小さいうちは巻き戻しに気づきにくい"
  summary: "予測で先に進め、本物の入力で巻き戻して再計算する。前提は、同じ入力で同じ結果になる決定性。"
tips:
- 同じ入力列で必ず同じ結果になる決定性が前提なので、乱数や浮動小数点の扱いをそろえる必要がある
- 状態を保存して巻き戻せる設計にし、保存と復元の漏れがないか確かめるとよい
- 予測が大きく外れる場面では表示が跳ぶので、遅延の大きい相手との対戦では限界があることを意識する
---

## 概要

ロールバック方式は、対戦ゲームのネットワーク同期方式の1つ。相手の入力が届くまで待つのではなく、入力を予測して先にゲームを進め、実際の入力が届いたら予測が外れた時点まで状態を巻き戻して再計算する。相手の入力を待たずに進められるため、遅延を感じにくい(自分の入力に数フレームの遅延を入れる実装もある)。

## 仕組み

- 相手の入力は、直前の入力が続くなどの方法で予測する
- 自分の入力と予測した入力でシミュレーションを進め、結果を表示する
- 実際の入力が届いたら予測と比べ、違っていたらそのフレームまで巻き戻して再計算する
- 前提として、同じ入力列からは必ず同じ結果になる決定性のあるシミュレーションが必要
- 巻き戻すために、過去の状態を保存しておく必要がある

## つまずきやすい点

- 決定性が崩れると、両者の画面で結果が食い違う。乱数の種や浮動小数点の計算順序までそろえる必要がある
- 状態の保存・復元に漏れがあると、巻き戻し後の結果が正しくならない
- 遅延が大きいと予測の外れが増え、表示の跳びが目立つようになる

## 操作例

1. 相手の入力を予測し、自分の入力と合わせてゲームを進める
2. 実際の入力が届いたら、予測と一致するか確認する
3. 外れていたら、その時点まで巻き戻して再計算する
4. 再計算した結果を表示する
