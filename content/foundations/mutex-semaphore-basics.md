---
name: "ミューテックスとセマフォの基礎"
category: IT知識
subcategory: "OS・アーキテクチャ"
summary: "複数のスレッドが同じデータを同時に書き換えないよう、順番を守らせる仕組み。"
claim: "ミューテックスは1人だけ、セマフォは決まった数だけ、同時に使わせる。"
operationSteps:
  - label: "共有データを守る範囲を決める"
    note: "同時に書き換えると壊れる部分(クリティカルセクション)を見つける"
  - label: "入る前にロックを取る"
    note: "ミューテックスを取得する。ほかのスレッドが持っていれば、空くまで待つ"
  - label: "処理を行う"
    note: "ロックを持つスレッドだけが、共有データを操作する"
  - label: "ロックを返す"
    note: "処理が終わったら、必ずロックを解放する"
  - label: "待っていたスレッドが入る"
    note: "解放されると、待っていたスレッドの1つが、ロックを取得して進む"
quiz:
  - question: "複数のスレッドが同じ変数を同時に書き換えて、結果が壊れる問題を何というか"
    choices:
      - "競合状態(レースコンディション)"
      - "コンパイルエラー"
      - "メモリの断片化"
    answer: 0
    explanation: "ミューテックスなどで、書き換えを1つずつに制限して防ぐ。"
visual:
  kind: zones
  question: 3つのスレッドが同じ変数を更新するとき、中に入れるのは何人?
  legend:
    - key: inside
      label: ロックを持って処理中
      tone: green
      mark: ▶
    - key: waiting
      label: 空くのを待っている
      tone: amber
      mark: 待
    - key: done
      label: 処理が終わった
      tone: blue
      mark: 済
  zones:
    - id: crit
      label: クリティカルセクション
      note: ミューテックスは同時に1人だけ
    - id: queue
      label: 待ち行列
      note: ロックが空くまで待つ
    - id: out
      label: 完了
      note: ロックを返して出た
  items:
    - id: t1
      label: スレッド1
    - id: t2
      label: スレッド2
    - id: t3
      label: スレッド3
  steps:
    - short: 範囲を決める
      place:
        t1: queue
        t2: queue
        t3: queue
      state:
        t1: waiting
        t2: waiting
        t3: waiting
      zoneFocus:
        - crit
      verdict: 同時に書き換えると壊れる部分(共有変数の更新)を守る範囲にする
    - short: ロックを取る
      place:
        t1: crit
      state:
        t1: inside
      highlight:
        - t1
      zoneFocus:
        - crit
      verdict: スレッド1がミューテックスを取得。中に入れるのは1人だけ
    - short: 処理する
      highlight:
        - t1
        - t2
        - t3
      callout:
        value: 1 / 3 人
        label: 同時に入っている数
      verdict: ロックを持つスレッド1だけが共有データを操作し、他は待つ
    - short: ロックを返す
      place:
        t1: out
      state:
        t1: done
      highlight:
        - t1
      zoneFocus:
        - out
      verdict: 処理が終わったら必ず解放する。例外でも解放される仕組みを使う
    - short: 次が入る
      place:
        t2: crit
      state:
        t2: inside
      highlight:
        - t2
      zoneFocus:
        - crit
      verdict: ○ 待っていたスレッド2が入る。セマフォなら決まった数(N人)まで同時に入れる
  summary:
    columns:
      - ミューテックス
      - セマフォ
    rows:
      - label: 同時に入れる数
        cells:
          - 1人
          - N人まで
      - label: 使いどころ
        cells:
          - 変数の更新を守る
          - 接続数などの上限
    note: 守る範囲は必要最小限に。広すぎると並列の利点が失われる。
tips:
  - ロックはfinallyやwithなど、例外でも必ず解放される書き方にするとよい
  - 守る範囲は必要最小限にして、並列の利点を残すとよい
  - 複数のロックを取る順序はそろえて、デッドロックを防ぐとよい
---

## 概要

複数のスレッドが同じ変数を同時に書き換えると、結果が壊れる(競合状態)。これを防ぐのが**ミューテックス**(排他制御)で、同時に1つのスレッドだけを通す。**セマフォ**は、カウンターを持ち、決まった数まで同時に通す。

## 基礎文法

| 仕組み | 同時に入れる数 | 例 |
| --- | --- | --- |
| ミューテックス | 1つ | 1つの変数の更新を守る |
| セマフォ | N個まで | 同時に使える接続数を制限する |

## つまずきやすい点

- ロックを取ったまま例外などで抜けると、解放されず、ほかのスレッドが永久に待つ。解放を確実にする仕組み(finallyやwith)を使う
- 複数のロックを違う順序で取ると、デッドロックになる。取る順序をそろえる
- ロックの範囲が広すぎると、並列の利点が失われる。守る範囲は必要最小限にする

## 実装例(コード)

```python
import threading

count = 0
lock = threading.Lock()

def add():
    global count
    with lock:          # 抜けるときに自動で解放される
        count += 1
```
