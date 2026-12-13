---
name: パストラバーサルの基礎
category: IT知識
subcategory: セキュリティ
summary: ../を使って公開範囲の外のファイルを読ませる攻撃。パスを正規化して範囲内か確かめて防ぐ。
operationSteps:
  - label: ファイル名を入力から受け取る
    note: ダウンロードや画像表示で名前を指定させる機能が入口
  - label: ../で親ディレクトリへ遡る
    note: 公開フォルダの外にあるファイルへパスが伸びる
  - label: 範囲外のファイルが読まれる
    note: 設定ファイルや認証情報等が漏れる
  - label: 正規化して範囲内か検証する
    note: 絶対パスに直し、公開フォルダ配下かを確認する
visual:
  kind: tree
  mode: tree
  question: "ファイル名の指定で、なぜ公開範囲の外が読める?"
  legend:
    - { key: "ok", label: "公開範囲内", tone: "green", mark: "○" }
    - { key: "bad", label: "範囲外への逸脱", tone: "pink", mark: "×" }
    - { key: "dir", label: "フォルダ", tone: "blue", mark: "場" }
  items:
    - { id: "srv", label: "srv/", note: "親ディレクトリ" }
    - { id: "public", label: "public/", parent: "srv", note: "公開フォルダ" }
    - { id: "manual", label: "manual.pdf", parent: "public" }
    - { id: "secret", label: "secret.txt", parent: "srv", note: "設定・秘密情報" }
    - { id: "evil", label: "../secret.txt", parent: "public", note: "入力された名前", hidden: true }
  steps:
    - short: "名前を受け取る"
      state: { srv: "dir", public: "dir", manual: "ok" }
      focus: [manual]
      verdict: "ファイル名を入力から受け取る機能が入口になる。manual.pdfはpublic配下"
    - short: "遡る指定"
      reveal: [evil]
      state: { evil: "bad" }
      run: [evil, srv, secret]
      focus: [evil]
      verdict: "../はpublicから親のsrvへ遡る指定。連結すると公開範囲の外を指す"
    - short: "範囲外が読まれる"
      state: { secret: "bad" }
      focus: [secret]
      callout: { value: "× 範囲外", label: "publicの外" }
      verdict: "× 検証なしに開くと、publicの外にある設定ファイルや秘密情報まで読めてしまう"
    - short: "検証して防ぐ"
      enabled: { evil: false }
      state: { secret: "dir" }
      focus: [public]
      verdict: "○ 正規化した絶対パスがpublic配下かを確認し、外なら拒否する"
  summary: "../で範囲外へ遡らせる攻撃。正規化して公開フォルダ配下か検証すれば防げる。"
tips:
  - 文字列から../を取り除く対策は二重指定等で抜けやすいので、正規化後の検証を使う
  - ファイル名をそのまま使わず、IDからサーバー側で実ファイルへ対応付ける設計が堅い
  - URL符号化された%2e%2e%2f等も、復号後のパスで検証しないと見逃す
---

## 概要

パストラバーサル(ディレクトリトラバーサル)は、ファイル名の入力に`../`を含めて親ディレクトリへ遡り、公開範囲の外のファイルを読ませる攻撃。ファイルダウンロードや画像表示のように、名前を指定してファイルを開く機能が入口になる。

## 仕組み

- アプリが`public/` + 入力された名前、のようにパスを連結してファイルを開く
- 入力が`../secret.txt`だと、連結結果は`public/../secret.txt`、つまり公開フォルダの外を指す
- OSはこのパスをそのまま解決するため、検証がなければ範囲外のファイルが読めてしまう
- 対策は、パスを正規化(絶対パス化)してから、公開フォルダ配下にあるかを確認すること

## つまずきやすい点

- `../`という文字列を除去する対策は、`....//`のような二重指定や符号化で抜けられやすい
- URL符号化(`%2e%2e%2f`)やバックスラッシュ(Windows)など、表記のゆれを吸収してから検証する必要がある
- シンボリックリンクを辿ると、正規化後も範囲外へ出る場合がある。実パスで確認する
- 読み取りだけでなく、アップロード先の指定に使われると任意の場所への書き込みにもつながる

## 実装例(コード)

```python
from pathlib import Path

BASE = Path("/srv/www/public").resolve()

def safe_path(name: str) -> Path:
    p = (BASE / name).resolve()   # ../を解決した絶対パスにする
    if not p.is_relative_to(BASE):
        raise ValueError("公開範囲の外です")
    return p

print(safe_path("manual.pdf"))       # /srv/www/public/manual.pdf
try:
    safe_path("../secret.txt")
except ValueError as e:
    print(e)                         # 公開範囲の外です
```
