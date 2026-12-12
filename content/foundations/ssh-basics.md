---
name: SSHの基礎
category: IT知識
subcategory: Linux・シェル操作
masteryBadge: review
summary: 離れたサーバーへ暗号化された通信で安全にログイン・操作するためのプロトコルとツール。
operationSteps:
  - label: 鍵ペアを生成する
    note: "ssh-keygen等で公開鍵・秘密鍵のペアを作成する"
  - label: 公開鍵をサーバーへ登録する
    note: サーバー側の authorized_keys に公開鍵を追加する
  - label: 秘密鍵を使って接続する
    menuPath: "ssh -i ~/.ssh/my_key user@example.com"
  - label: サーバーが公開鍵で署名を検証する
    note: 検証に成功すればパスワードなしでログインできる
visual:
  actors:
    - id: me
      label: 手元の端末
      note: ~/.ssh/my_key
    - id: server
      label: サーバー
      note: example.com
  kind: sequence
  legend:
    - key: secret
      label: 秘密鍵(外に出さない)
      mark: 秘
      tone: pink
    - key: public
      label: 公開鍵(登録してよい)
      mark: 公
      tone: cyan
    - key: ok
      label: 検証成功
      mark: ○
      tone: green
  messages:
    - from: me
      id: keygen
      key: public
      label: ssh-keygen で鍵ペア生成
      note: 公開鍵と秘密鍵のペア
      to: me
    - from: me
      id: register
      key: public
      label: 公開鍵を登録
      note: authorized_keys へ追加
      to: server
    - from: me
      id: connect
      key: secret
      label: ssh -i ~/.ssh/my_key user@example.com
      note: 秘密鍵は手元に置いたまま使う
      to: server
    - from: server
      id: verify
      key: ok
      label: 公開鍵で署名を検証してログイン許可
      note: パスワード不要
      to: me
  question: パスワードなしでログインできるのは、なぜ?
  steps:
    - send:
        - keygen
      short: 鍵ペア生成
      state:
        me: secret
      verdict: 公開鍵と秘密鍵のペアを作る。秘密鍵は手元から出さない
    - send:
        - register
      short: 公開鍵を登録
      state:
        server: public
      verdict: ○ 公開鍵だけをサーバーの authorized_keys に置く
    - send:
        - connect
      short: 秘密鍵で接続
      verdict: ssh -i で秘密鍵を指定して接続する。通信は暗号化される
    - send:
        - verify
      short: 検証
      state:
        me: ok
        server: ok
      verdict: ○ 登録済み公開鍵と対になる秘密鍵だと分かれば、パスワードなしで入れる
  summary: 公開鍵をサーバーへ登録し、対になる秘密鍵を手元で使うのが公開鍵認証。秘密鍵を共有・コミットすると誰でも入れてしまう。
tips:
  - 秘密鍵を作ったら、.gitignore に入っているか確かめてから作業を続けるとよい
  - 接続先が多いときは ~/.ssh/config に別名と鍵を書いておくと、打つ量が減る
  - ログインできないときは、登録した公開鍵と指定した秘密鍵が対か確かめるとよい
---

## 概要

SSH(Secure Shell)は、ネットワーク越しに別のコンピュータへ安全にログインし、コマンドを実行するためのプロトコル。通信内容は暗号化されており、パスワードやコマンドの内容が盗聴されるリスクを大幅に減らす。GitHubへのプッシュ認証やクラウドサーバーの操作など、開発の様々な場面で使われている。

## 基礎文法

```bash
ssh user@example.com          # サーバーへログイン
ssh -i ~/.ssh/my_key user@example.com  # 特定の秘密鍵を指定してログイン

scp local_file.txt user@example.com:/remote/path/  # ファイルをリモートへ転送
```

- 公開鍵認証: あらかじめサーバーに登録しておいた公開鍵と対になる秘密鍵を使ってログインする方式。パスワード認証よりも安全性が高いとされる

## つまずきやすい点

- 秘密鍵は絶対に他人と共有してはならない。誤ってバージョン管理([.gitignoreの基礎](/foundations/gitignore-basics))に含めてコミットしてしまうと、その鍵を使って誰でもサーバーへログインできてしまう深刻な事故になる
- 公開鍵と秘密鍵の役割を混同しやすい。「公開」鍵はサーバー側に登録して構わないが、「秘密」鍵は手元の端末から絶対に外に出してはいけない、という非対称性を理解する必要がある
- `~/.ssh/config`に接続先ごとの設定(ホスト名のエイリアス、使用する鍵ファイル等)をまとめておくと、複数のサーバーを扱う際に長いコマンドを毎回打たずに済む

## 実装例(コード)

```
# ~/.ssh/config の設定例
Host myserver
    HostName 203.0.113.10
    User alice
    IdentityFile ~/.ssh/my_key

# 以降は ssh myserver だけで接続できる
```
