---
name: "CSP(コンテンツセキュリティポリシー)の基礎"
category: IT知識
subcategory: "セキュリティ"
summary: "ページが読み込んでよいスクリプトや画像の取得元を、HTTPヘッダーで制限して、XSSの被害を減らす。"
claim: "CSPは、ページが読み込んでよいものの取得元を、ブラウザに指示する。"
operationSteps:
  - label: "サーバーがCSPのヘッダーを返す"
    note: "Content-Security-Policyヘッダーに、許可する取得元を書く"
  - label: "ブラウザがページを読み込む"
    note: "ページ内の、スクリプト・画像・スタイルの取得元を確認する"
  - label: "許可された取得元か判定する"
    note: "ヘッダーの許可リストに合うかを、ブラウザが判定する"
  - label: "許可されないものはブロックする"
    note: "合わないスクリプトなどは、実行や読み込みをしない"
  - label: "違反を記録して見直す"
    note: "報告先(report-toなど)を指定して違反報告を集め、ポリシーを調整する"
quiz:
  - question: "CSPが主に防ぐ攻撃はどれか"
    choices:
      - "XSS(クロスサイトスクリプティング)"
      - "停電"
      - "ディスクの故障"
    answer: 0
    explanation: "許可していない取得元のスクリプトを実行させないことで、被害を減らす。"
visual:
  kind: sequence
  question: "差し込まれたスクリプトを、ブラウザはどう止める?"
  legend:
    - { key: "local", label: "ブラウザの内部処理", tone: "gray", mark: "・" }
    - { key: "policy", label: "ポリシー(CSP ヘッダー)", tone: "blue", mark: "P" }
    - { key: "allow", label: "許可・実行", tone: "green", mark: "○" }
    - { key: "block", label: "ブロック", tone: "pink", mark: "×" }
    - { key: "report", label: "違反の報告", tone: "amber", mark: "!" }
  actors:
    - { id: "browser", label: "ブラウザ" }
    - { id: "server", label: "自サイト", note: "ページを配る" }
    - { id: "collector", label: "報告の受け口", note: "違反を集める" }
  messages:
    - { id: "req", from: "browser", to: "server", label: "ページを要求", key: "local" }
    - { id: "page", from: "server", to: "browser", label: "HTML + CSP ヘッダー", note: "Content-Security-Policy に、許可する取得元を書く(例: script-src 'self')", key: "policy" }
    - { id: "parse", from: "browser", to: "browser", label: "取得元を確認", note: "スクリプト・画像・スタイルが、どこのものかを調べる", key: "local" }
    - { id: "judge", from: "browser", to: "browser", label: "許可リストと照合", note: "ヘッダーに書かれた取得元に合うかを判定する", key: "policy" }
    - { id: "own", from: "browser", to: "server", label: "自サイトの app.js を取得", note: "'self' に合うので、読み込んで実行する", key: "allow" }
    - { id: "block", from: "browser", to: "browser", label: "差し込まれたスクリプトを止める", note: "許可されない取得元・インラインのものは、読み込みも実行もしない", key: "block" }
    - { id: "report", from: "browser", to: "collector", label: "違反を報告", note: "ポリシーに指定した届け先へ、ブロックした記録を送る", key: "report" }
    - { id: "tune", from: "collector", to: "collector", label: "ポリシーを見直す", note: "正常な機能まで止めていないかも確かめる", key: "local" }
  steps:
    - short: "ヘッダー"
      send: ["req", "page"]
      verdict: "サーバーが、許可する取得元をヘッダーでブラウザに伝える"
    - short: "読み込み"
      send: ["parse"]
      verdict: "ブラウザは、ページ内のスクリプトや画像の取得元を調べる"
    - short: "判定"
      send: ["judge", "own"]
      verdict: "○ script-src 'self' に合う、自サイトのスクリプトだけが読み込まれて実行される"
    - short: "ブロック"
      send: ["block"]
      verdict: "× 合わないスクリプトは、実行されない(XSS の被害を減らす)"
    - short: "報告と見直し"
      send: ["report", "tune"]
      verdict: "報告先(report-toなど)を指定して違反報告を集め、ポリシーを調整していく"
  summary: "CSP は、指示ごとに許可した取得元のものだけをブラウザに読み込ませる。入力のエスケープなどの基本対策の代わりではなく、補う仕組み。"
tips:
  - 導入時はReport-Onlyで違反報告を集め、正常な機能が止まらないか確かめてから本適用するとよい。
  - インラインが必要でもunsafe-inlineに逃げず、nonceやハッシュで許可できないか先に確かめるとよい。
  - CSPを入れたら終わりにせず、入力のエスケープが残っているかを別に確かめるとよい。
---

## 概要

**CSP**(Content Security Policy)は、HTTPのヘッダーで、ページが読み込んでよいスクリプト・画像・スタイルなどの**取得元を制限**する仕組み。たとえ攻撃者が悪意のあるスクリプトを差し込んでも、許可されていない取得元のものは、ブラウザが実行しないので、XSSの被害を減らせる。

## 基礎文法

| 指示 | 意味 |
| --- | --- |
| default-src 'self' | 同じ取得元のものだけを許可する |
| script-src 'self' | スクリプトは同じ取得元だけ |
| img-src https: | 画像はHTTPSのものを許可する |

## つまずきやすい点

- インラインのスクリプトは、既定でブロックされる。許可するには、nonceやハッシュを使う(`unsafe-inline` は避ける)
- いきなり強い設定にすると、正常な機能が動かなくなる。最初は、報告だけを行う方式(Report-Only)で試す
- CSPは、XSSの対策を補う仕組みで、入力のエスケープなどの基本対策の代わりにはならない

## 実装例(コード)

```http
Content-Security-Policy: default-src 'self'; img-src 'self' https:
```
