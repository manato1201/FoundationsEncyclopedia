---
name: "シークレット管理の基礎"
category: IT知識
subcategory: "セキュリティ"
summary: "パスワードやAPIキーを、コードに書かず、安全な場所に置いて、必要なときだけ渡す。"
claim: "秘密の値は、コードに書かず、コードの外から渡す。"
operationSteps:
  - label: "秘密の値を洗い出す"
    note: "APIキー・パスワード・トークンなど、漏れてはいけない値を把握する"
  - label: "コードやリポジトリに書かない"
    note: "ソースコードやGitの履歴に含めない。`.env` は `.gitignore` に入れる"
  - label: "シークレット管理サービス等に保管する"
    note: "保管は管理サービス等。環境変数は実行時に渡す手段で、保管場所そのものではない"
  - label: "実行時に渡す"
    note: "アプリの起動時に、環境変数などとして読み込む"
  - label: "定期的に更新し、漏れたら無効にする"
    note: "鍵を入れ替える(ローテーション)。漏れた鍵は、すぐに無効にする"
quiz:
  - question: "秘密の値を誤ってGitにコミットしてしまったとき、まず行うべきことはどれか"
    choices:
      - "その鍵を無効にして、新しく作り直す"
      - "何もしない"
      - "コミットメッセージを変える"
    answer: 0
    explanation: "履歴に残っていて、すでに漏れた可能性があるため、無効にするのが先。"
visual:
  kind: zones
  question: "API キーやパスワードは、どこに置けばよい?"
  legend:
    - { key: "found", label: "洗い出した", tone: "amber", mark: "?" }
    - { key: "bad", label: "コードに直書き", tone: "pink", mark: "×" }
    - { key: "kept", label: "保管中", tone: "blue", mark: "保" }
    - { key: "used", label: "実行時に使用中", tone: "green", mark: "使" }
    - { key: "new", label: "入れ替えた新しい値", tone: "violet", mark: "新" }
    - { key: "revoked", label: "無効にした", tone: "gray", mark: "無" }
  zones:
    - { id: "code", label: "コード・Git の履歴", note: "共有すると漏れる場所" }
    - { id: "store", label: "保管場所", note: "シークレット管理のサービス等" }
    - { id: "app", label: "実行中のアプリ", note: "起動時に読み込む" }
  items:
    - { id: "apikey", label: "API キー" }
    - { id: "dbpass", label: "DB パスワード" }
    - { id: "token", label: "トークン" }
  steps:
    - short: "洗い出す"
      place: { apikey: "code", dbpass: "code", token: "code" }
      state: { apikey: "found", dbpass: "found", token: "found" }
      highlight: ["apikey", "dbpass", "token"]
      verdict: "漏れてはいけない値が、どこにあるかを洗い出す"
    - short: "コードに書かない"
      state: { apikey: "bad", dbpass: "bad", token: "bad" }
      zoneFocus: ["code"]
      verdict: "× コードや Git の履歴に残すと、共有したときに漏れる。.env は .gitignore へ"
    - short: "保管する"
      place: { apikey: "store", dbpass: "store", token: "store" }
      state: { apikey: "kept", dbpass: "kept", token: "kept" }
      zoneFocus: ["store"]
      verdict: "保管はシークレット管理サービス等に置く。環境変数は実行時に渡す手段"
    - short: "実行時に渡す"
      place: { apikey: "app", dbpass: "app", token: "app" }
      state: { apikey: "used", dbpass: "used", token: "used" }
      zoneFocus: ["app"]
      verdict: "○ アプリの起動時に、環境変数などとして読み込ませる"
    - short: "更新・無効化"
      place: { token: "store" }
      state: { apikey: "new", token: "revoked" }
      highlight: ["apikey", "token"]
      verdict: "定期的に入れ替える。漏れた値は、すぐに無効にして作り直す"
  summary: "秘密の値は、コードに書かず、コードの外に置いて、実行時にだけ渡す。入れ替え(ローテーション)を続け、漏れたらすぐ無効にする。"
tips:
  - .envを作ったら、コミットする前に.gitignoreに入っているかで確かめる
  - 鍵を誤ってコミットしたら、履歴の削除より先に無効化して作り直すとよい
  - 本番の鍵を手元の開発で使わず、テスト用と本番用で分けておくとよい
---

## 概要

APIキーやパスワードのような**シークレット**を、ソースコードに直接書くと、リポジトリを共有したときに漏れる。専用の管理サービス等に保管し、環境変数などで実行時にだけ渡すのが基本。

## 基礎文法

| 方法 | 特徴 |
| --- | --- |
| 環境変数 | 実行時に渡す手段。手軽だが、子プロセスへの継承など漏洩経路に注意 |
| シークレット管理のサービス | 権限の管理・更新・監査ができる |

## つまずきやすい点

- **一度でもコミットした値は、Gitの履歴に残る**。あとから削除しても、漏れたものとして、鍵を無効にして作り直す
- ログや、エラーメッセージに、秘密の値を出さない
- テスト用と本番用で、鍵を分ける。本番の鍵を、手元の開発で使わない

## 実装例(コード)

```python
import os

api_key = os.environ["API_KEY"]  # コードに書かず、環境変数から読む
```
