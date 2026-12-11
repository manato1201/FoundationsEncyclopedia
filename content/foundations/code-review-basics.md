---
name: コードレビューの基礎
category: IT知識
subcategory: ソフトウェア工学・開発プロセス
masteryBadge: done
summary: 他の開発者が書いたコードを、マージ前に確認し、フィードバックを行うプロセス。
operationSteps:
  - label: 正しさを確認する
    note: 意図した通りに動作するか、エッジケースを見落としていないか
  - label: 可読性を確認する
    note: 他の開発者が読んで理解できるか、命名は適切か
  - label: 設計を確認する
    note: 既存のアーキテクチャと整合しているか、過度に複雑になっていないか
  - label: テストを確認する
    note: 変更に対応するテストが書かれているか
visual:
  kind: sequence
  question: マージ前のレビューでは、何を順に確かめる?
  legend:
    - key: ask
      label: 指摘・質問
      tone: amber
      mark: '?'
    - key: fix
      label: 修正
      tone: green
      mark: ○
    - key: check
      label: 確認
      tone: blue
      mark: 見
  actors:
    - id: author
      label: 作者
      note: プルリクエスト
    - id: reviewer
      label: レビュアー
  messages:
    - id: edge
      from: reviewer
      to: author
      label: 空リストのときは?
      note: エッジケースの確認
      key: ask
    - id: edgefix
      from: author
      to: reviewer
      label: 空なら0を返すよう修正
      key: fix
    - id: naming
      from: reviewer
      to: author
      label: d は何の日数?
      note: 命名の確認
      key: ask
    - id: rename
      from: author
      to: reviewer
      label: daysSinceLastLoginに改名
      key: fix
    - id: design
      from: reviewer
      to: author
      label: 既存の割引計算と重複では?
      note: 設計の整合確認
      key: ask
    - id: reuse
      from: author
      to: reviewer
      label: 既存関数を使うよう変更
      key: fix
    - id: test
      from: reviewer
      to: author
      label: 空リストのテストは?
      key: ask
    - id: addtest
      from: author
      to: reviewer
      label: テストを追加、全件通過
      key: fix
  steps:
    - short: 正しさ
      send:
        - edge
        - edgefix
      verdict: △ 空リストのエッジケース漏れを、マージ前に見つけて直す
    - short: 可読性
      send:
        - naming
        - rename
      verdict: dでは意味が伝わらないので、意図が伝わる名前に直す
    - short: 設計
      send:
        - design
        - reuse
      verdict: 既存アーキテクチャと重複する実装を作らず、既存関数を再利用する
    - short: テスト
      send:
        - test
        - addtest
      verdict: ○ 変更に対応するテストが追加され、全件通過してからマージする
  summary: 正しさ・可読性・設計・テストの観点で確認し、指摘は対象と代替案を明確にして建設的に伝える。
tips:
  - 指摘には対象の行と代替案を添えると、人格攻撃に受け取られにくい
  - 数千行の変更は分割して出すと、レビュアーが丁寧に確認できる
  - 書式など自動で判定できるものはLinterに任せ、議論を本質に集中させるとよい
---

## 概要

コードレビューは、[プルリクエスト](/foundations/pull-request-basics)としてまとめられた変更を、本流にマージする前に他の開発者が確認するプロセス。バグの早期発見だけでなく、知識の共有・コーディング規約の維持・設計の一貫性の確保といった複数の目的を持つ。

## 基礎文法

レビューで確認する観点の例:

- **正しさ**: 意図した通りに動作するか、エッジケースを見落としていないか
- **可読性**: 他の開発者が読んで理解できるか、命名は適切か
- **設計**: 既存のアーキテクチャと整合しているか、過度に複雑になっていないか
- **テスト**: 変更に対応するテストが書かれているか

## つまずきやすい点

- レビューコメントが人格攻撃のように受け取られると、レビュー文化そのものが萎縮してしまう。「このコードのこの部分が」という対象を明確にし、代替案を添えるなど、建設的なフィードバックの書き方が重要になる
- 巨大な変更(数千行に及ぶプルリクエスト)は、レビュアーが全てを丁寧に確認しきれず、形式的な承認になりがち。変更を小さく分割してレビューしやすくすることが、レビューの質を保つ実務的な工夫になる
- 「レビュアーの好み」と「客観的な問題点」を混同したコメントは、レビューを不必要に長引かせることがある。プロジェクトでコーディング規約やスタイルガイドを明文化し、Linterのような自動チェックに任せられる部分は自動化しておくと、レビューの議論を本質的な問題に集中させられる

## 実装例(コード)

```bash
# GitHub CLIでプルリクエストにレビューコメントを付ける例
gh pr review 123 --comment --body "この関数の命名をより具体的にすると良さそうです"
```
