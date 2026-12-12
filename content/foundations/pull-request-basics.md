---
name: プルリクエストの基礎
category: IT知識
subcategory: バージョン管理
masteryBadge: done
summary: ブランチの変更を本流に取り込む前に、レビューと議論の場を設けるための仕組み。
operationSteps:
  - label: ブランチを作成する
    note: mainから新しいブランチを作成し、変更をコミットする
  - label: プルリクエストを作成する
    note: リモートリポジトリへpushし、変更内容と意図をまとめる
  - label: レビューを受ける
    note: レビュアーがコードを確認し、コメント・修正依頼・承認を行う
  - label: マージする
    note: この運用では、承認とCI通過を確認してからmainへマージする
visual:
  kind: sequence
  question: ブランチの変更は、mainに入る前に何を通る?
  legend:
    - key: open
      label: レビュー中
      tone: amber
      mark: PR
    - key: approved
      label: 承認・CI通過
      tone: green
      mark: ✓
  actors:
    - id: dev
      label: 開発者
    - id: host
      label: GitHub
    - id: rev
      label: レビュアー
    - id: ci
      label: CI
  messages:
    - id: m1
      from: dev
      to: dev
      label: ブランチで変更
      note: mainから切ってコミット
    - id: m2
      from: dev
      to: host
      label: pushしてPR作成
      note: 変更内容と意図をまとめる
    - id: m3
      from: host
      to: ci
      label: 自動テスト実行
    - id: m4
      from: rev
      to: host
      label: コメント・修正依頼
    - id: m5
      from: dev
      to: host
      label: 修正をpush
    - id: m5b
      from: host
      to: ci
      label: 修正後にCIを再実行
      note: 修正後のコミットで自動テストを再実行する
    - id: m6
      from: rev
      to: host
      label: 承認(Approve)
    - id: m7
      from: host
      to: host
      label: mainへマージ
  steps:
    - short: ブランチ作成
      send:
        - m1
      verdict: mainからブランチを切り、変更をコミットする。まだmainには入らない
    - short: PR作成
      send:
        - m2
        - m3
      state:
        host: open
      verdict: pushしてPRを作ると、レビューの場ができCIの自動テストも走る
    - short: レビュー
      send:
        - m4
        - m5
        - m5b
        - m6
      state:
        host: approved
      verdict: コメントに対応して修正をpushし、再実行されたCIの通過と承認が揃う
    - short: マージ
      send:
        - m7
      verdict: ○ この運用では、承認とCI通過を確認してから変更をmainへマージする
  summary: PRは統合前のレビュー・議論・自動テストの場。承認とCI通過をマージの必須条件にするかはブランチ保護などのリポジトリ設定次第。1つのPRは1つの目的に対応させる。
tips:
  - 無関係な変更を詰め込むとレビューの質が下がるので、1つのPRは1つの目的に絞るとよい。
  - 修正のたびにforce pushすると差分が追いにくくなるため、積み重ね方針をチームで決めるとよい。
  - 承認は問題ないという意思表示なので、形式だけのApproveになっていないか確かめるとよい。
---

## 概要

プルリクエスト(PR、GitLabではマージリクエストと呼ばれる)は、あるブランチの変更を別のブランチ(通常は`main`)に統合する前に、レビュー・議論・自動テストの実行といったプロセスを挟むための仕組み。GitHub・GitLab・Bitbucketなど多くのホスティングサービスが標準機能として提供している。

## 基礎文法

典型的なプルリクエストのワークフロー:

1. `main`から新しいブランチを作成し、変更をコミットする
2. リモートリポジトリへpushし、プルリクエストを作成する
3. レビュアーがコードを確認し、コメント・修正依頼・承認を行う
4. 必要な修正を重ね、修正後に再実行されたCIのパス([CIパイプラインの基本ステージ](/foundations/ci-pipeline-basics))と承認が揃ったら`main`へマージする(承認・CI通過を必須にするかはブランチ保護などのリポジトリ設定次第)

## つまずきやすい点

- 1つのプルリクエストに複数の無関係な変更を詰め込むと、レビュアーが変更の意図を把握しづらくなり、レビューの質が下がる。「1つのPRは1つの目的に対応させる」という原則を守ると、レビューも履歴の追跡もしやすくなる
- レビューコメントへの対応として新しいコミットを積み重ねるか、既存のコミットを修正して上書きするかはチームの方針次第。頻繁に`force push`で履歴を書き換えると、レビュアーが「どこが新しく変わったのか」を追いにくくなることがある
- 承認(Approve)は「このコードに問題がない」という意思表示であり、レビュアーにも一定の責任が伴う。形式的に承認するだけのレビューが常態化すると、レビュープロセス自体が形骸化してしまう

## 実装例(コード)

```bash
# GitHub CLIを使ってプルリクエストを作成する例
gh pr create --title "機能Xを追加" --body "変更内容の説明..."
```
