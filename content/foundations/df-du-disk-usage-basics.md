---
name: "dfとduでディスクの使用量を調べる"
category: IT知識
subcategory: "Linux・シェル操作"
summary: "dfはディスク全体の空き容量を、duはフォルダごとの使用量を調べる。容量不足の原因を探す。"
claim: "dfで全体の空きを、duで大きいフォルダを探す。"
operationSteps:
  - label: "容量不足に気づく"
    note: "「No space left on device」などのエラーや、書き込みの失敗が起きる"
  - label: "dfで全体の空きを確認する"
    note: "`df -h` で、ディスクごとの、使用量と空き容量を見る"
  - label: "いっぱいの場所を特定する"
    note: "使用率が高いディスク(マウント先)を見つける"
  - label: "duで大きいフォルダを探す"
    note: "`du -h --max-depth=1 /` で、フォルダごとの使用量を比べ、大きいものを順にたどる(権限のない場所はエラーになる)"
  - label: "不要なものを整理する"
    note: "古いログや一時ファイルなど、安全に消せるものだけを整理する"
quiz:
  - question: "ディスク全体の空き容量を確認するコマンドはどれか"
    choices:
      - "df"
      - "du"
      - "cat"
    answer: 0
    explanation: "dfは全体の使用量と空き、duはフォルダごとの使用量。"
visual:
  approx: 容量は説明用の例
  bars:
    - id: root
      label: / 全体(df)
      tone: violet
    - id: varlog
      label: /var/log
      tone: pink
    - id: varlib
      label: /var/lib
      tone: blue
    - id: home
      label: /home
      tone: cyan
    - id: usr
      label: /usr
      tone: gray
  kind: bars
  legend:
    - key: full
      label: 使用率が高い
      mark: '!'
      tone: pink
    - key: target
      label: 整理の対象
      mark: 掃
      tone: amber
    - key: ok
      label: 問題なし
      mark: ○
      tone: green
  max: 100
  question: ディスクが満杯のとき、どのフォルダが容量を食っている?
  scaleLabel: 使用量(/ は合計100GB)
  steps:
    - focus:
        - root
      labels:
        home: '?'
        root: 98GB / 空き2GB
        usr: '?'
        varlib: '?'
        varlog: '?'
      short: 満杯
      state:
        root: full
      values:
        home: 0
        root: 98
        usr: 0
        varlib: 0
        varlog: 0
      verdict: × 「No space left on device」。書き込みが失敗し始める
    - callout:
        label: df -h の使用率(例)
        value: 98%
      focus:
        - root
      short: dfで全体
      values:
        root: 98
      verdict: df -h で、どのディスク(マウント先)が埋まっているかを見る
    - focus:
        - root
      short: 場所を特定
      state:
        root: full
      verdict: △ 埋まっているのは / だと分かった。だが中身の内訳はまだ不明
    - focus:
        - varlog
      labels:
        home: 13GB
        usr: 10GB
        varlib: 20GB
        varlog: 55GB
      short: duで内訳
      state:
        home: ok
        usr: ok
        varlib: ok
        varlog: target
      values:
        home: 13
        usr: 10
        varlib: 20
        varlog: 55
      verdict: ○ du -h --max-depth=1 / で比べると、/var/log の55GBが突出している
    - focus:
        - root
        - varlog
      labels:
        root: 48GB / 空き52GB
        varlog: 5GB
      short: 整理
      state:
        root: ok
        varlog: ok
      values:
        root: 48
        varlog: 5
      verdict: ○ 古いログを整理して空きが52GBに戻った。消してよいものだけを消す
  summary: df は全体の空き、du はフォルダごとの内訳。全体を見てから大きいフォルダを順にたどると、原因にたどり着ける。
  unit: GB
tips:
  - du の出力は sort -h へパイプすると、大きいフォルダが下に並んで見つけやすい
  - 消しても容量が戻らないときは、開いたままのプロセスが掴んでいないか確かめるとよい
  - 容量不足の前に df -h を定期的に見て、使用率の伸びに気づけるようにするとよい
---

## 概要

ディスクの容量が足りなくなったときは、2つのコマンドで原因を探す。**df**は、ディスク全体の使用量と空きを表示する。**du**は、フォルダやファイルごとの使用量を表示する。

## 基礎文法

| コマンド | 調べるもの | 例 |
| --- | --- | --- |
| df | ディスク全体の使用量・空き | `df -h` |
| du | フォルダごとの使用量 | `du -h --max-depth=1 /var` |

## つまずきやすい点

- `-h` を付けると、KBやGBなど、読みやすい単位で表示される
- ファイルを消しても、プロセスがそのファイルを開いたままだと、容量が戻らない場合がある
- 何を消してよいか分からないものは、消さない。システムのファイルを誤って消すと、動作に影響する

## 実装例(コード)

```bash
df -h
du -h --max-depth=1 /var | sort -h
```
