---
name: システムコールの基礎
category: IT知識
subcategory: OS・アーキテクチャ
summary: アプリがファイルやネットワークを使うために、OSへ処理を依頼する窓口。
claim: "アプリは、OSの機能を、システムコールを通して使う。"
operationSteps:
  - label: アプリが機能を呼び出す
    note: ファイルを開く、ネットワークへ送る、といった処理を、ふだんのライブラリ関数から呼び出す
  - label: システムコールでOSへ依頼する
    note: ライブラリ関数の内部で、OSの機能を使うための窓口(システムコール)が呼ばれる
  - label: カーネルモードに切り替わる
    note: 守られた領域であるOSの核(カーネル)で、特権のある処理が実行される
  - label: OSが処理して結果を返す
    note: ハードウェアへの操作などをOSが行い、結果をアプリに返す
  - label: ユーザーモードに戻る
    note: 結果を受け取って、アプリの処理が続く
quiz:
  - question: "アプリがファイルを読むとき、OSの機能を使うための窓口はどれか"
    choices:
      - "システムコール"
      - "CSS"
      - "コンパイラ"
    answer: 0
    explanation: "ファイルやネットワークなどの資源は、OSが管理しており、システムコールを通して使う。"
visual:
  kind: sequence
  question: アプリがファイルを開くとき、依頼はどこを通る?
  legend:
    - key: local
      label: アプリ側の処理
      tone: gray
      mark: ・
    - key: call
      label: システムコールの依頼
      tone: blue
      mark: →
    - key: kernel
      label: カーネルモードの処理
      tone: pink
      mark: 特
    - key: back
      label: 結果の返却
      tone: green
      mark: 戻
  actors:
    - id: app
      label: アプリ
      note: ユーザーモード
    - id: lib
      label: ライブラリ
      note: openやprintなど
    - id: kernel
      label: カーネル
      note: カーネルモード(特権)
  messages:
    - id: open
      from: app
      to: lib
      label: open(ファイル)
      key: local
    - id: syscall
      from: lib
      to: kernel
      label: システムコールで依頼
      note: 決められた窓口を通る
      key: call
    - id: work
      from: kernel
      to: kernel
      label: ディスクを操作する
      note: 特権のある処理
      key: kernel
    - id: result
      from: kernel
      to: lib
      label: 結果を返す
      key: back
    - id: cont
      from: lib
      to: app
      label: アプリの処理が続く
      key: back
  steps:
    - short: 呼び出す
      send:
        - open
      verdict: アプリはふだんのライブラリ関数から機能を呼び出す
    - short: OSへ依頼
      send:
        - syscall
      verdict: ライブラリの内部で、OSへの窓口であるシステムコールが呼ばれる
    - short: モード切替
      send:
        - work
      verdict: カーネルモードに切り替わり、特権のある処理が実行される
    - short: 結果を返す
      send:
        - result
      verdict: OSがハードウェアへの操作を行い、結果をアプリ側に返す
    - short: 戻る
      send:
        - cont
      verdict: ○ ユーザーモードに戻り、アプリの処理が続く
  summary: アプリが勝手にハードウェアを操作できないのは、この窓口で守られているから。細かい読み書きはまとめる方が速い。
tips:
  - 細かい読み書きを大量に行うと遅くなるので、まとめて読み書きするとよい
  - Linuxではstraceで、プログラムが呼ぶシステムコールを観察できる
  - システムコールの名前はOSで違うので、移植時はライブラリ経由か確かめるとよい
---

## 概要

アプリは、ファイル・ネットワーク・メモリといった資源を、直接は操作できない。これらはOSが管理しており、アプリは**システムコール**という決められた窓口を通して、OSへ処理を依頼する。ふだんは、プログラミング言語のライブラリ関数(`open` や `print` など)が、内部でシステムコールを呼んでいる。

## 基礎文法

| 用語 | 意味 |
| --- | --- |
| ユーザーモード | アプリが動く、権限が制限された状態 |
| カーネルモード | OSの核が動く、特権のある状態 |
| システムコール | ユーザーモードからカーネルモードへ処理を依頼する窓口 |

## つまずきやすい点

- システムコールは、通常の関数呼び出しよりも切り替えの手間がかかる。細かい読み書きを大量に行うと、遅くなりやすい(まとめて読み書きする工夫がある)
- システムコールの種類や名前はOSごとに異なる(LinuxとWindowsで違う)。言語のライブラリが、その違いを隠していることが多い
- アプリが勝手にハードウェアを操作できないのは、この仕組みで守られているから

## 実装例(コード)

```bash
# Linuxで、プログラムが呼び出すシステムコールを観察する
strace -e trace=openat,read ls
```
