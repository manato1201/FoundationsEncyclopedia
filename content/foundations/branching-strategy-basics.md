---
name: "ブランチ戦略の基礎(Git Flow・GitHub Flow・トランクベース)"
category: IT知識
subcategory: "バージョン管理"
summary: "チームでブランチをどう使うかの代表的な型。リリースの頻度とチームの規模で選ぶ。"
claim: "ブランチ戦略は、リリースの頻度とチームの形に合わせて選ぶ。"
operationSteps:
  - label: "チームの状況を確認する"
    note: "リリースの頻度、人数、テストの自動化の度合いを確認する"
  - label: "定期リリースならGit Flowを検討する"
    note: "develop・release・hotfixなど、役割ごとのブランチを持つ。管理は手厚いが、複雑になる"
  - label: "継続的に出すならGitHub Flowを検討する"
    note: "mainを常に出せる状態に保ち、機能ごとのブランチからプルリクエストで統合する"
  - label: "さらに頻繁に統合するならトランクベースを検討する"
    note: "短命のブランチで、mainへ小まめに統合する。フィーチャーフラグなどと併用する"
  - label: "運用して見直す"
    note: "実際の運用で困ったところを見て、ルールを調整する"
quiz:
  - question: "継続的に公開するWebサービスに向きやすい、シンプルな型はどれか"
    choices:
      - "GitHub Flow"
      - "Git Flow"
      - "ブランチを使わない"
    answer: 0
    explanation: "mainを常に出せる状態に保ち、機能ごとの短いブランチで進める。"
visual:
  kind: graph
  directed: true
  question: リリースの出し方で、ブランチの型はどう変わる?
  legend:
  - key: good
    label: 向いている
    mark: ○
    tone: green
  - key: fair
    label: 条件しだい
    mark: △
    tone: amber
  - key: poor
    label: 向かない
    mark: ×
    tone: pink
  nodes:
  - id: gf-main
    label: main
    x: 34
    y: 8
  - id: gf-dev
    label: dev
    x: 14
    y: 34
  - id: gf-feat
    label: feat
    x: 14
    y: 60
  - id: gf-rel
    label: release
    x: 10
    y: 88
  - id: gf-hot
    label: hotfix
    x: 34
    y: 88
  - id: gh-main
    label: main
    x: 64
    y: 8
  - id: gh-feat
    label: feat
    x: 64
    y: 44
  - id: tr-main
    label: main
    x: 88
    y: 8
  - id: tr-feat
    label: 短命
    x: 88
    y: 44
  edges:
  - from: gf-feat
    to: gf-dev
  - from: gf-dev
    to: gf-rel
  - from: gf-rel
    to: gf-main
  - from: gf-hot
    to: gf-main
  - from: gh-feat
    to: gh-main
  - from: tr-feat
    to: tr-main
  steps:
  - short: 状況確認
    nodes: {}
    notes:
      gf-rel: Git Flow
      gh-feat: GitHub Flow
      tr-feat: トランク
    focus: []
    verdict: 選ぶ前に、リリース頻度・人数・テストの自動化を確認する
  - short: Git Flow
    nodes:
      gf-main: good
      gf-dev: good
      gf-feat: good
      gf-rel: good
      gf-hot: good
      gh-main: fair
      gh-feat: fair
      tr-main: poor
      tr-feat: poor
    notes:
      gf-rel: Git Flow
      gh-feat: GitHub Flow
      tr-feat: トランク
    focus:
    - gf-main
    - gf-dev
    - gf-feat
    - gf-rel
    - gf-hot
    verdict: ○ 定期リリースや複数バージョン保守なら、develop・release・hotfixを持つGit Flow
  - short: GitHub Flow
    nodes:
      gf-main: fair
      gf-dev: fair
      gf-feat: fair
      gf-rel: fair
      gf-hot: fair
      gh-main: good
      gh-feat: good
      tr-main: fair
      tr-feat: fair
    notes:
      gf-rel: Git Flow
      gh-feat: GitHub Flow
      tr-feat: トランク
    focus:
    - gh-main
    - gh-feat
    verdict: ○ 継続的に公開するWebサービスなら、main+機能ブランチのGitHub Flow
  - short: トランクベース
    nodes:
      gf-main: poor
      gf-dev: poor
      gf-feat: poor
      gf-rel: poor
      gf-hot: poor
      gh-main: fair
      gh-feat: fair
      tr-main: good
      tr-feat: good
    notes:
      gf-rel: Git Flow
      gh-feat: GitHub Flow
      tr-feat: トランク
    focus:
    - tr-main
    - tr-feat
    verdict: ○ 自動テストが整い頻繁に出すなら、短命ブランチのトランクベース
  - short: 見直し
    nodes:
      gf-main: fair
      gf-dev: fair
      gf-feat: fair
      gf-rel: fair
      gf-hot: fair
      gh-main: fair
      gh-feat: fair
      tr-main: fair
      tr-feat: fair
    notes:
      gf-rel: Git Flow
      gh-feat: GitHub Flow
      tr-feat: トランク
    focus: []
    verdict: 型を厳密に真似ることが目的ではない。運用の困りごとを見てREADMEのルールを直す
  summary:
    columns:
    - Git Flow
    - GitHub Flow
    - トランクベース
    rows:
    - label: ブランチの種類
      cells:
      - 5種(常設はmain・develop)
      - main+短命のfeature
      - ほぼmainだけ
    - label: 向く場面
      cells:
      - ○ 定期リリース
      - ○ 継続公開
      - ○ 頻繁な統合
tips:
  - ブランチが長生きしそうなら、統合を待たずに分岐元(mainやdevelop)の最新をこまめに取り込んで競合を小さく保つとよい。
  - 決めたルールはREADMEに書き、新メンバーが最初のPRで迷わないかで確かめるとよい。
  - 型に迷ったら、まずGitHub Flowで始めて困りごとが出た所だけ足すと、複雑さを持ち込まずに済む。
---

## 概要

チームでGitを使うとき、どのブランチを作り、どうmainへ統合するかのルールが**ブランチ戦略**。代表的な型がいくつかあり、リリースの頻度やテストの自動化の度合いで、向き不向きがある。

## 基礎文法

| 型 | 特徴 | 向く場面 |
| --- | --- | --- |
| Git Flow | developやreleaseなど、役割ごとにブランチを分ける | 定期的なリリース、複数バージョンの保守 |
| GitHub Flow | mainと、機能ごとの短いブランチだけ | 継続的に公開するWebサービス |
| トランクベース | mainへ小まめに統合する | 自動テストが整った、頻繁なリリース |

## つまずきやすい点

- 型を厳密に真似することが目的ではない。チームに合わない手間は、省いてよい
- ブランチを長く生かすほど、統合時の競合が大きくなる。短い期間で統合する
- ルールを決めても、書いて共有しないと、守られない。READMEなどにまとめる

## 実装例(コード)

```bash
# GitHub Flowの流れ
git switch -c feature/login   # 機能ごとにブランチを作る
git push -u origin feature/login
# プルリクエストでレビューして、mainへ統合する
```
