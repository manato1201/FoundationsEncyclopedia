---
name: "コンピューターの起動の流れ"
category: IT知識
subcategory: "OS・アーキテクチャ"
summary: "電源を入れてから、ファームウェア・ブートローダー・カーネルを順に経て、OSが使えるようになる流れ。"
claim: "起動は、小さなプログラムから順に、大きなプログラムへ引き継いでいく。"
operationSteps:
  - label: "電源を入れる"
    note: "CPUが、決まった場所にあるファームウェア(BIOS/UEFI)のプログラムを実行する"
  - label: "ハードウェアを確認する"
    note: "メモリやキーボードなどの状態を確認する(POST)"
  - label: "ブートローダーを読み込む"
    note: "ディスクにあるブートローダーを探して、メモリに読み込み、実行する"
  - label: "カーネルを読み込む"
    note: "ブートローダーが、OSの核(カーネル)をメモリに読み込んで、制御を渡す"
  - label: "サービスが起動する"
    note: "カーネルが、最初のプロセス(initやsystemdなど)を起動し、それが各種サービスを立ち上げる"
  - label: "ログインできる状態になる"
    note: "画面にログインが表示され、ユーザーが使える状態になる"
quiz:
  - question: "起動の順序として正しいものはどれか"
    choices:
      - "ファームウェア → ブートローダー → カーネル"
      - "カーネル → ファームウェア → ブートローダー"
      - "ブートローダー → カーネル → ファームウェア"
    answer: 0
    explanation: "小さなプログラムから順に、次のプログラムを読み込んで引き継ぐ。"
visual:
  kind: zones
  question: 電源を入れた直後、制御は誰から誰へ渡っていく?
  legend:
    - key: running
      label: いま実行中
      tone: green
      mark: ▶
    - key: waiting
      label: まだ読み込まれていない
      tone: gray
      mark: ・
    - key: done
      label: 役目を終えた
      tone: blue
      mark: 済
  zones:
    - id: rom
      label: ファームウェア
      note: BIOS/UEFI。決まった場所にある
    - id: disk
      label: ディスク
      note: ブートローダーとカーネルが置いてある
    - id: mem
      label: メモリ
      note: 読み込まれて実行される場所
    - id: user
      label: ログイン画面
      note: ユーザーが使える状態
  items:
    - id: fw
      label: ファームウェア
    - id: bl
      label: ブートローダー
    - id: kernel
      label: カーネル
    - id: init
      label: init/systemd
    - id: login
      label: ログイン
  steps:
    - short: 電源ON
      place:
        fw: rom
        bl: disk
        kernel: disk
      state:
        fw: running
        bl: waiting
        kernel: waiting
      zoneFocus:
        - rom
      verdict: CPUはまず、決まった場所にあるファームウェアを実行する
    - short: POST
      highlight:
        - fw
      zoneFocus:
        - rom
      verdict: ファームウェアがメモリやキーボードなどのハードウェアを確認する(POST)
    - short: ブートローダー
      place:
        bl: mem
      state:
        fw: done
        bl: running
      highlight:
        - bl
      zoneFocus:
        - disk
        - mem
      verdict: ディスクのブートローダーを探してメモリに読み込み、実行する
    - short: カーネル
      place:
        kernel: mem
      state:
        bl: done
        kernel: running
      highlight:
        - kernel
      zoneFocus:
        - mem
      verdict: ブートローダーがカーネルを読み込み、制御を渡す
    - short: サービス起動
      place:
        init: mem
      state:
        init: running
      highlight:
        - init
      zoneFocus:
        - mem
      verdict: カーネルが最初のプロセス(init/systemd)を起動し、それが各種サービスを立ち上げる
    - short: ログイン
      place:
        login: user
      state:
        login: running
      highlight:
        - login
      zoneFocus:
        - user
      verdict: ○ 小さなプログラムから順に引き継いで、ログインできる状態になる
  summary: 起動はファームウェア→ブートローダー→カーネル→サービスの順に、小さなプログラムが次のプログラムを読み込んで引き継ぐ。
tips:
  - 起動しないときは、画面の表示からどの段階で止まったかを切り分けるとよい
  - ブートの優先順位を変えたら、意図したディスクから起動するか再起動して確かめる
  - systemd環境ではsystemd-analyzeで起動の所要時間を確認できる
---

## 概要

電源を入れてからOSが使えるようになるまでには、複数の段階がある。最初に動く小さなプログラムが、次に動くプログラムを読み込んで引き継ぐ。ファームウェア → ブートローダー → カーネル → サービスの順に進む。

## 基礎文法

| 段階 | 役割 |
| --- | --- |
| ファームウェア(BIOS/UEFI) | ハードウェアの初期化、ブートローダーの探索 |
| ブートローダー | カーネルをメモリに読み込む |
| カーネル | OSの核。デバイスやメモリの管理を始める |
| init / systemd | 各種サービスを起動する |

## つまずきやすい点

- 起動順序の設定(ブートの優先順位)を間違えると、意図しないディスクから起動する
- 複数のOSを入れる(デュアルブート)ときは、ブートローダーの設定が重要になる
- ブートローダーやカーネルが壊れると、OSが起動しない。修復用のメディアを用意しておく

## 実装例(コード)

```bash
# Linuxで、起動の所要時間を確認する(systemd環境)
systemd-analyze
```
