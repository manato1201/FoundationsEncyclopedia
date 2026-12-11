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
  kind: compare
  question: リリースの出し方で、ブランチの型はどう変わる?
  legend:
    - key: branch
      label: 常にあるブランチ
      tone: blue
      mark: B
  columns:
    - id: gitflow
      label: Git Flow
      tag: 定期リリース
      tone: violet
      units:
        count: 5
        cols: 5
        label: main・develop・release・hotfix・feature
    - id: github
      label: GitHub Flow
      tag: 継続公開
      tone: green
      units:
        count: 2
        cols: 2
        label: main・feature
    - id: trunk
      label: トランクベース
      tag: 頻繁に統合
      tone: amber
      units:
        count: 1
        cols: 1
        label: main(短命ブランチはすぐ統合)
  steps:
    - short: 状況確認
      cells:
        gitflow:
          lit: 5
          text: リリースは定期的か
        github:
          lit: 2
          text: 常に出せるか
        trunk:
          lit: 1
          text: 自動テストは整ったか
      verdict: 選ぶ前に、リリース頻度・人数・テストの自動化を確認する
    - short: Git Flow
      cells:
        gitflow:
          lit: 5
          mark: good
          text: 役割ごとに分けて管理
          note: 複数バージョン保守向き
        github:
          lit: 2
          mark: fair
          text: 保守用に分けにくい
        trunk:
          lit: 1
          mark: poor
          text: 版ごとの保守に弱い
      verdict: ○ 定期リリースや複数バージョン保守なら、develop・release・hotfixを持つGit Flow
    - short: GitHub Flow
      cells:
        gitflow:
          lit: 5
          mark: fair
          text: 管理は手厚いが複雑
        github:
          lit: 2
          mark: good
          text: mainを常に出せる状態に
          note: PRで統合
        trunk:
          lit: 1
          mark: fair
          text: 統合の頻度が要る
      verdict: ○ 継続的に公開するWebサービスなら、main+機能ブランチのGitHub Flow
    - short: トランクベース
      cells:
        gitflow:
          lit: 5
          mark: poor
          text: 統合が遅れ競合が育つ
        github:
          lit: 2
          mark: fair
          text: 短命なら近い
        trunk:
          lit: 1
          mark: good
          text: 小まめにmainへ統合
          note: フィーチャーフラグ併用
      verdict: ○ 自動テストが整い頻繁に出すなら、短命ブランチのトランクベース
    - short: 見直し
      cells:
        gitflow:
          lit: 5
          mark: fair
          text: 合わない手間は省く
        github:
          lit: 2
          mark: fair
          text: 困りごとで調整
        trunk:
          lit: 1
          mark: fair
          text: ルールを書いて共有
      verdict: 型を厳密に真似ることが目的ではない。運用の困りごとを見てREADMEのルールを直す
  summary:
    columns:
      - Git Flow
      - GitHub Flow
      - トランクベース
    rows:
      - label: 常にあるブランチ
        cells:
          - 5種前後
          - main+feature
          - ほぼmainだけ
      - label: 向く場面
        cells:
          - ○ 定期リリース
          - ○ 継続公開
          - ○ 頻繁な統合
tips:
  - ブランチが長生きしそうなら、統合を待たずにmainの最新をこまめに取り込んで競合を小さく保つとよい。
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
