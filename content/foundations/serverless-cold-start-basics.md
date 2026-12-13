---
name: "サーバーレスのコールドスタートの基礎"
category: IT知識
subcategory: クラウド
summary: "しばらく使われていない関数は、実行環境の用意から始まるため最初の応答が遅くなる。温まっている間はその遅さがない。"
operationSteps:
  - label: "しばらく呼ばれていない状態で要求が来る"
    note: "実行環境は用意されていない"
  - label: "実行環境を用意し、初期化が走る"
    note: "ランタイムの起動やライブラリの読み込み"
  - label: "関数本体が実行されて応答する"
    note: "初期化の分だけ最初の応答が遅い"
  - label: "続けて呼ばれると環境が再利用される"
    note: "初期化なしで関数本体から始まる"
  - label: "また間が空くと環境は片付けられる"
    note: "次の要求は再びコールドスタートになる"
visual:
  kind: timeline
  question: "最初の1回だけ、なぜ応答が遅い?"
  approx: "時間の長さは相対的な例"
  duration: 10
  tick: 2
  unit: "相対時間"
  tracks:
    - { id: first, label: "1回目の要求", tone: amber }
    - { id: second, label: "2回目の要求", tone: green }
  spans:
    - { id: init, from: 0, to: 3, label: "環境の用意と初期化", track: first, tone: amber, hidden: true }
    - { id: run1, from: 3, to: 4, label: "関数本体", track: first, tone: blue, hidden: true }
    - { id: run2, from: 5, to: 6, label: "関数本体だけ", track: second, tone: green, hidden: true }
  events:
    - { id: req1, t: 0, label: "要求", track: first, hidden: true }
    - { id: req2, t: 5, label: "要求", track: second, hidden: true }
  steps:
    - reveal: [req1]
      playhead: 0
      short: "要求が来る"
      verdict: "しばらく呼ばれていないため、実行環境は用意されていない"
    - reveal: [init]
      focus: [init]
      playhead: 3
      short: "初期化"
      verdict: "ランタイムの起動と初期化が、関数本体の前に走る"
    - reveal: [run1]
      focus: [run1]
      playhead: 4
      short: "応答"
      callout: { value: "初期化+本体", label: "1回目の応答時間" }
      verdict: "△ 本体は同じでも、初期化の分だけ最初の応答が遅い"
    - reveal: [req2, run2]
      focus: [run2]
      playhead: 6
      short: "再利用"
      verdict: "○ 続けて呼ばれると環境が再利用され、本体だけですぐ応答する"
    - playhead: 10
      short: "片付け"
      verdict: "間が空くと環境は片付けられ、次は再びコールドスタートになる"
  summary: "遅さの正体は初期化。頻度が低い関数ほど当たりやすく、初期化を軽くすることが対策になる。"
tips:
  - "初期化で重い読み込みや接続をすると、その分だけコールドスタートが長くなる"
  - "応答時間の目標がある処理では、温まっている状態だけでなく初回も測っておく"
  - "定期的に呼んで温め続ける方法は、費用と確実性の両面で先に検討する"
---

## 概要

サーバーレスの関数は、呼ばれたときに実行環境が用意されて動く。しばらく呼ばれていない状態からの最初の実行では、ランタイムの起動や初期化処理が関数本体の前に走るため、応答が遅くなる。これをコールドスタートと呼ぶ。続けて呼ばれている間は環境が再利用され、この遅さはない。

## 仕組み

- 要求が来ると、温まっている実行環境があればそれを使い、なければ新しく用意する
- 初期化には、ランタイムの起動、ライブラリの読み込み、関数の外側に書いた初期化コードの実行などが含まれる
- 並行に多くの要求が来ると、環境が複数用意され、それぞれで初期化が走ることがある
- 間が空くと環境は片付けられ、次は再びコールドスタートになる。保持される時間は事業者側の都合で決まり、保証されないことが多い

## つまずきやすい点

- 平均の応答時間だけ見ると、たまに当たるコールドスタートの遅さが見えない。割合の高い側の値も見る
- 関数の外側で重い初期化をすると、温まっている間は速いが初回が遅くなる。初期化は必要な分だけにする
- ローカルのファイルやメモリ上の状態が次回も残る前提で書くと、環境が片付けられたときに壊れる

## 実装例(コード)

```python
# 初期化は実行環境ごとに、関数の外側で1回。重い処理を詰め込みすぎない
import json

CONFIG = json.loads('{"limit": 10}')  # 軽い初期化の例

def handler(event, context):
    return {"limit": CONFIG["limit"], "input": event.get("name")}
```
