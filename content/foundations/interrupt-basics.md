---
name: 割り込みの基礎
category: IT知識
subcategory: OS・アーキテクチャ
summary: キー入力やタイマーなど、外からの知らせでCPUが処理を一時中断して対応する仕組み。
claim: "割り込みは、CPUへの『いま対応して』という知らせ。"
operationSteps:
  - label: CPUがプログラムを実行している
    note: ふだんは、アプリの命令を順に実行している
  - label: 装置が割り込みを知らせる
    note: キー入力、ネットワークの到着、タイマーの満了などで、装置がCPUへ知らせる
  - label: 実行中の状態を保存する
    note: 途中だった処理に戻れるように、レジスタの内容などを保存する
  - label: 割り込み処理を実行する
    note: 知らせの種類に対応する処理(割り込みハンドラ)を実行する
  - label: 元の処理に戻る
    note: 保存した状態を復元して、中断した処理を続ける
quiz:
  - question: "割り込みが起きたとき、CPUが最初にすることとして適切なものはどれか"
    choices:
      - "実行中の状態を保存してから、対応する処理に移る"
      - "実行中の処理を捨てて、最初から始める"
      - "何も起きなかったことにする"
    answer: 0
    explanation: "元の処理に戻れるように、状態を保存してから割り込み処理へ移る。"
visual:
  kind: sequence
  question: キー入力が来たとき、実行中のプログラムはどうなる?
  legend:
    - key: local
      label: 手元の処理
      tone: gray
      mark: ・
    - key: signal
      label: 割り込みの知らせ
      tone: pink
      mark: '!'
    - key: handle
      label: 割り込み処理
      tone: amber
      mark: 処
    - key: resume
      label: 元の処理へ復帰
      tone: green
      mark: 戻
  actors:
    - id: app
      label: プログラム
      note: 命令を順に実行中
    - id: cpu
      label: CPU/OS
      note: 状態の保存と復元
    - id: kbd
      label: キーボード
      note: いつ押されるか不明
  messages:
    - id: run
      from: app
      to: app
      label: 命令を実行中
      key: local
    - id: irq
      from: kbd
      to: cpu
      label: キーが押された!
      note: 割り込みの知らせ
      key: signal
    - id: save
      from: cpu
      to: cpu
      label: レジスタなどを保存
      note: 戻れるようにする
      key: local
    - id: handler
      from: cpu
      to: kbd
      label: ハンドラが入力を受け取る
      key: handle
    - id: back
      from: cpu
      to: app
      label: 状態を復元して再開
      key: resume
  steps:
    - short: 実行中
      send:
        - run
      verdict: ふだんはアプリの命令を順に実行している
    - short: 知らせ
      send:
        - irq
      verdict: 装置がCPUへ「いま対応して」と知らせる。何度も確認し続ける必要がない
    - short: 状態を保存
      send:
        - save
      verdict: 途中だった処理に戻れるよう、レジスタの内容などを保存する
    - short: ハンドラ
      send:
        - handler
      verdict: 知らせの種類に対応する割り込みハンドラを実行する
    - short: 復帰
      send:
        - back
      verdict: ○ 保存した状態を復元し、中断した処理を続ける
  summary: 割り込み処理は短く保つのが原則。タイマー割り込みはプロセス切り替えの合図にも使われる。
tips:
  - 割り込みの中で長い処理をすると、ほかの割り込みへの対応が遅れるので短く保つとよい
  - 知らせが頻繁に来る装置では、ポーリングの方が向く場合もあると覚えるとよい
  - Linuxでは/proc/interruptsで割り込みの回数を確認できる
---

## 概要

**割り込み**は、CPUが実行している処理を一時的に止めて、別の処理を先に行う仕組み。キー入力、ネットワークからのデータ到着、タイマーの満了など、いつ起きるか分からない出来事に、すぐ対応できる。この仕組みがあるので、CPUが装置を何度も確認し続ける(ポーリング)必要がなくなる。

## 基礎文法

| 種類 | 例 |
| --- | --- |
| ハードウェア割り込み | キーボード・マウス・ディスク・ネットワーク・タイマー |
| ソフトウェア割り込み | システムコール、ゼロ除算などの例外 |

## つまずきやすい点

- 割り込み処理は短く保つ。長い処理を割り込みの中で行うと、ほかの割り込みへの対応が遅れる
- 割り込みは、OSのスケジューリング(プロセスの切り替え)にも使われる。タイマー割り込みで、実行するプロセスを切り替える
- ポーリングと割り込みは、どちらが良いとは決まらない。知らせが頻繁に来る装置では、ポーリングが向く場合もある

## 実装例(コード)

```bash
# Linuxで、割り込みの回数を確認する
cat /proc/interrupts
```
