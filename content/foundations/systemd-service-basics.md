---
name: systemdでサービスを動かす基礎
category: IT知識
subcategory: Linux・シェル操作
summary: ユニットファイルに起動の方法を書いて、systemctlで開始・停止・自動起動を管理する。
claim: "systemdは、常駐させたいプログラムを、起動・停止・再起動まで管理する。"
operationSteps:
  - label: ユニットファイルを書く
    note: "起動するコマンドや、再起動の条件を書いた .service ファイルを作る(例: /etc/systemd/system)"
  - label: 設定を読み込ませる
    note: "ファイルを置いたら、systemctl daemon-reload で systemd に読み込ませる"
  - label: サービスを開始する
    note: "systemctl start 名前 で起動する"
  - label: 自動起動を有効にする
    note: "systemctl enable 名前 で、OSの起動時に自動で始まるようにする"
  - label: 状態とログを確認する
    note: "systemctl status 名前 で状態を、journalctl -u 名前 でログを見る"
quiz:
  - question: "サービスをOSの起動時に自動で始めるようにするコマンドはどれか"
    choices:
      - "systemctl enable"
      - "systemctl status"
      - "systemctl daemon-reload"
    answer: 0
    explanation: "enableで自動起動を有効にする。startは今すぐ起動するだけで、再起動後は始まらない。"
visual:
  items:
    - id: unit
      label: myapp.service
    - id: app
      label: node server.js
    - id: autostart
      label: 自動起動の登録
    - id: log
      label: ログ(journal)
  kind: zones
  legend:
    - key: written
      label: 書いた設定
      mark: 書
      tone: gray
    - key: loaded
      label: 読み込み済み
      mark: 読
      tone: blue
    - key: running
      label: 実行中
      mark: ○
      tone: green
    - key: auto
      label: 自動起動が有効
      mark: 自
      tone: cyan
  question: start しただけのサービスは、再起動後にどうなる?
  steps:
    - place:
        unit: file
      short: ユニット作成
      state:
        unit: written
      verdict: ExecStart と Restart=on-failure、[Install] の WantedBy を .service ファイルに書く(WantedBy があって初めて enable で登録できる)
      zoneFocus:
        - file
    - highlight:
        - unit
      place:
        unit: systemd
      short: 読み込ませる
      state:
        unit: loaded
      verdict: systemctl daemon-reload で systemd に新しい設定を読ませる
      zoneFocus:
        - systemd
    - highlight:
        - app
      place:
        app: process
      short: 開始
      state:
        app: running
      verdict: ○ systemctl start myapp で今すぐ起動する。ただし再起動後は始まらない
      zoneFocus:
        - process
    - highlight:
        - autostart
      place:
        autostart: boot
      short: 自動起動
      state:
        autostart: auto
      verdict: ○ systemctl enable で OS 起動時にも始まる。start とは別の設定
      zoneFocus:
        - boot
    - highlight:
        - app
        - log
      place:
        log: process
      short: 状態とログ
      verdict: systemctl status で状態を、journalctl -u myapp でログを見る
      zoneFocus:
        - process
  summary: ユニットファイルに起動方法を書き、daemon-reload で読ませ、start で今すぐ、enable で起動時に始める。状態とログは status と journalctl で見る。
  zones:
    - id: file
      label: ユニットファイル
      note: /etc/systemd/system/myapp.service
    - id: systemd
      label: systemd
      note: daemon-reload で読み込む
    - id: process
      label: 実行中プロセス
      note: ExecStart のコマンド
    - id: boot
      label: OS起動時
      note: enable で登録される
tips:
  - ユニットファイルを直したら daemon-reload を忘れずに実行してから再起動するとよい
  - enable --now を使うと、自動起動の有効化と今すぐの起動を一度に済ませられる
  - 動かないときは status のあと journalctl -u でログの末尾を確かめるとよい
---

## 概要

多くのLinuxでは、サービス(常駐するプログラム)の管理に**systemd**が使われる。起動のしかたを**ユニットファイル**に書いておき、`systemctl` コマンドで開始・停止・再起動・自動起動の設定を行う。

## 基礎文法

ユニットファイルの例(`/etc/systemd/system/myapp.service`):

```ini
[Unit]
Description=My App

[Service]
ExecStart=/usr/bin/node /opt/myapp/server.js
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

| コマンド | 意味 |
| --- | --- |
| `systemctl start 名前` | 今すぐ起動する |
| `systemctl enable 名前` | OSの起動時に自動で始める |
| `systemctl status 名前` | 状態を確認する |
| `journalctl -u 名前` | そのサービスのログを見る |

## つまずきやすい点

- ユニットファイルを変更したら、`systemctl daemon-reload` で読み込ませる。忘れると、古い設定のまま動く
- `start`と`enable`は別。`start`だけでは、再起動後に始まらない
- サービスに渡す環境変数や、実行するユーザーは、ユニットファイルで指定する。手動で動かしたときと環境が違うので、動き方が変わることがある

## 実装例(コード)

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now myapp   # 自動起動を有効にして、今すぐ起動する
systemctl status myapp
```
