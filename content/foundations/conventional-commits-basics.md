---
name: "Conventional Commitsの基礎"
category: "IT知識"
subcategory: "バージョン管理"
summary: "コミットメッセージの先頭に型(feat・fixなど)を付ける規約。変更の種類が機械的に読め、版番号や変更履歴の自動生成に使える。"
operationSteps:
  - label: "変更の種類を型で選ぶ"
    note: "feat・fix・docsなどから選ぶ"
  - label: "範囲を付けてもよい"
    note: "feat(parser)のように対象を書く"
  - label: "要約を1行で書く"
    note: "何をしたかを短く書く"
  - label: "破壊的変更を明示する"
    note: "型の後の!かフッターで示す"
  - label: "ツールで検証・集計する"
    note: "版上げや変更履歴の材料になる"
visual:
  kind: nodes
  question: "型の違いは、版番号のどこに効く?"
  legend:
    - { key: breaking, label: "破壊的変更", tone: pink, mark: "!" }
    - { key: done, label: "自動生成できる", tone: green, mark: "✓" }
  nodes:
    - { id: feat, label: "feat(search)", col: 0, tag: "検索を追加", tone: green, outputs: [型] }
    - { id: fix, label: "fix(cart)", col: 0, tag: "丸め誤差を修正", tone: blue, outputs: [型] }
    - { id: brk, label: "feat(api)!", col: 0, tag: "idを文字列に", tone: pink, outputs: [型] }
    - { id: tool, label: "型を読む", col: 1, tag: "ツール", inputs: [feat, fix, "feat!"], outputs: [MINOR, PATCH, MAJOR] }
    - { id: vminor, label: "1.3.0", col: 2, tag: "MINOR +1", inputs: [版], outputs: [履歴] }
    - { id: vpatch, label: "1.2.1", col: 2, tag: "PATCH +1", inputs: [版], outputs: [履歴] }
    - { id: vmajor, label: "2.0.0", col: 2, tag: "MAJOR +1", inputs: [版], outputs: [履歴] }
    - { id: log, label: "変更履歴", col: 3, tag: "自動生成", inputs: [機能, 修正, 破壊] }
  edges:
    - { id: e1, from: "feat.型", to: "tool.feat" }
    - { id: e2, from: "fix.型", to: "tool.fix" }
    - { id: e3, from: "brk.型", to: "tool.feat!" }
    - { id: e4, from: "tool.MINOR", to: "vminor.版" }
    - { id: e5, from: "tool.PATCH", to: "vpatch.版" }
    - { id: e6, from: "tool.MAJOR", to: "vmajor.版" }
    - { id: e7, from: "vminor.履歴", to: "log.機能" }
    - { id: e8, from: "vpatch.履歴", to: "log.修正" }
    - { id: e9, from: "vmajor.履歴", to: "log.破壊" }
  steps:
    - short: "型を選ぶ"
      show: [feat, fix, brk, tool]
      connect: [e1, e2, e3]
      flow: [e1, e2, e3]
      verdict: "先頭の型で、機能追加か修正か破壊的変更かが機械的に読める"
    - short: "範囲"
      values: { "tool.feat": "(search)", "tool.fix": "(cart)", "tool.feat!": "(api)" }
      focus: [feat, fix, brk]
      verdict: "括弧の中の範囲は任意。search・cart・apiのように対象を絞って伝える"
    - short: "要約"
      values: { "feat.型": "検索を追加", "fix.型": "丸め誤差を修正", "brk.型": "idを文字列に" }
      focus: [feat, fix, brk]
      verdict: "型と範囲の後に、何をしたかの要約を短い1行で続ける"
    - short: "破壊的変更"
      show: [vminor, vpatch, vmajor]
      connect: [e4, e5, e6]
      flow: [e6]
      state: { brk: breaking, vmajor: breaking }
      focus: [brk, vmajor]
      verdict: "△ !やBREAKING CHANGEフッターが合図。1.2.0は2.0.0へ、featは1.3.0、fixは1.2.1へ"
    - short: "集計"
      show: [log]
      connect: [e7, e8, e9]
      flow: [e4, e5, e6, e7, e8, e9]
      state: { log: done }
      focus: [log]
      verdict: "○ 型がそろうと、版上げと変更履歴を自動生成しやすい"
  summary: "型・範囲・要約・破壊的変更の印で、変更の種類を機械的に読める形にする。"
tips:
  - "型の種類はチームで使う分だけに絞り、迷ったらfeatかfixかを先に判定する"
  - "破壊的変更は要約だけでなく、移行方法を本文やフッターに書くと利用者が助かる"
  - "フックやCIで形式を検証すると、書き忘れが履歴に混ざるのを防げる"
---

## 概要

Conventional Commitsは、コミットメッセージの書き方をそろえる規約。先頭に変更の種類を表す型を付けることで、人にもツールにも変更の種類が読み取れる。版番号の決定や変更履歴(CHANGELOG)の自動生成の材料に使われることが多い。

## 仕組み

基本形は次のとおり。

```text
<型>[任意の範囲]: <要約>

[任意の本文]

[任意のフッター]
```

規約で意味が定められているのは主に `feat` と `fix` で、それ以外はよく使われる慣習の型である。

| 型 | 意味 | 版番号への対応の目安 |
| --- | --- | --- |
| `feat` | 機能追加 | MINORを上げる |
| `fix` | 不具合修正 | PATCHを上げる |
| `docs` | 文書のみ | 版上げに直結しない |
| `refactor` | 振る舞いを変えない整理 | 版上げに直結しない |
| `chore` | 雑務・設定など | 版上げに直結しない |

破壊的変更は、型や範囲の直後に `!` を付ける(例: `feat(api)!: ...`)か、フッターに `BREAKING CHANGE:` と書いて示す。これは[セマンティックバージョニング](/foundations/semantic-versioning-basics)のMAJORを上げる合図になる。

## つまずきやすい点

- 型の種類を増やしすぎると、書くたびに迷う。チームで使う型を絞って一覧化する
- 1コミットに複数の種類の変更が混ざると型を1つに決められない。コミット自体を分ける
- 規約は形式をそろえるもので、要約の分かりやすさまでは保証しない。要約は「何をしたか」を具体的に書く

## 操作例

```bash
git commit -m "feat(search): 商品名の部分一致検索を追加"
git commit -m "fix(cart): 合計金額の丸め誤差を修正"
git commit -m "feat(api)!: レスポンスのidを数値から文字列に変更"
```
