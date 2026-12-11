---
name: "Gitフックの基礎"
category: IT知識
subcategory: "バージョン管理"
summary: "コミットやプッシュの前後に、決めたスクリプトを自動で実行する仕組み。"
claim: "Gitフックは、コミットなどの前後に、自動でスクリプトを動かす。"
operationSteps:
  - label: "フックの種類を選ぶ"
    note: "コミット前(pre-commit)、メッセージ確認(commit-msg)、プッシュ前(pre-push)などから選ぶ"
  - label: "スクリプトを置く"
    note: "`.git/hooks` の中に、フックの名前のファイルとして置き、実行できるようにする"
  - label: "gitの操作で自動実行される"
    note: "コミットなどを行うと、対応するフックが自動で動く"
  - label: "結果で操作が止まる"
    note: "フックが失敗(0以外で終了)すると、コミットなどが中止される"
  - label: "チームで共有する方法を決める"
    note: "`.git` の中身はクローンで共有されないため、共有用の仕組みを使う"
quiz:
  - question: "フックのスクリプトが失敗(0以外で終了)すると、どうなるか"
    choices:
      - "コミットなどの操作が中止される"
      - "何も起きない"
      - "自動で修正される"
    answer: 0
    explanation: "失敗を返すことで、基準を満たさない操作を止められる。"
visual:
  kind: sequence
  question: lintに引っかかったコミットは、どう止まる?
  legend:
    - key: ready
      label: フック設置済み
      tone: amber
      mark: H
    - key: stopped
      label: 操作が中止
      tone: pink
      mark: ×
  actors:
    - id: dev
      label: 開発者
    - id: git
      label: git
    - id: hook
      label: pre-commitフック
    - id: team
      label: チーム共有
  messages:
    - id: m1
      from: dev
      to: dev
      label: 種類を選ぶ
      note: pre-commit / commit-msg / pre-push
    - id: m2
      from: dev
      to: git
      label: スクリプトを置く
      note: .git/hooks/pre-commit(実行権限つき)
    - id: m3
      from: dev
      to: git
      label: git commit
    - id: m4
      from: git
      to: hook
      label: 自動で実行
      note: npm run lint
    - id: m5
      from: hook
      to: git
      label: exit 1(失敗)
      note: コミット中止
    - id: m6
      from: dev
      to: team
      label: 共有方法を決める
      note: core.hooksPathなど
  steps:
    - short: 種類を選ぶ
      send:
        - m1
      verdict: 止めたい場面で選ぶ。書式確認ならコミット前のpre-commit
    - short: 置く
      send:
        - m2
      state:
        hook: ready
      verdict: .git/hooks/pre-commitに置き、実行できるようにする
    - short: 自動実行
      send:
        - m3
        - m4
      verdict: git commitのたびに、フックが自動でlintを走らせる
    - short: 止まる
      send:
        - m5
      state:
        git: stopped
      verdict: × lintが失敗して0以外で終わると、コミット自体が中止される
    - short: 共有
      send:
        - m6
      verdict: △ .gitの中身はクローンで共有されない。core.hooksPath等で共有方法を決める
  summary: フックは操作の前後に自動実行され、失敗で操作を止める。ただし--no-verifyで回避できるのでCIでも確認する。
tips:
  - フックが重いとコミットのたびに待たされるので、短い検査だけに絞るとよい。
  - '--no-verifyで回避できるため、最終確認はCI側にも同じ検査を置くとよい。'
  - 置いたのに動かないときは、まず実行権限が付いているか確かめるとよい。
---

## 概要

**Gitフック**は、コミットやプッシュなどの操作の前後に、自動でスクリプトを実行する仕組み。コミット前にコードの書式やテストを確認する、コミットメッセージの形式を確かめる、といった使い方ができる。

## 基礎文法

| フック | 実行されるとき |
| --- | --- |
| pre-commit | コミットを作る前 |
| commit-msg | コミットメッセージを確定する前 |
| pre-push | プッシュする前 |

## つまずきやすい点

- `.git/hooks` の中のファイルは、クローンしても共有されない。チームで使うには、リポジトリの中にスクリプトを置き、`core.hooksPath` で指定する、専用のツールを使う、などの方法がある
- フックの処理が重いと、コミットのたびに待たされる。短くとどめる
- フックは回避できる(`--no-verify`)。最終的な確認は、CIでも行う

## 実装例(コード)

```bash
#!/bin/sh
# .git/hooks/pre-commit (実行権限が必要)
npm run lint || exit 1
```
