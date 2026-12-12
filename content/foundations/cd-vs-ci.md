---
name: CIとCDの違い
category: Framework
subcategory: テスト・CI
masteryBadge: done
summary: 統合とテストの自動化を指すCIと、その先のリリースまでを自動化するCDの違い。しばしば1つの言葉として語られる。
operationSteps:
  - label: "コードをpushする"
    note: "変更を、リポジトリへ送る"
  - label: "CI: ビルドとテストを自動で行う"
    note: "統合した変更が、壊れていないかを、自動で確認する"
  - label: "CI: 結果を知らせる"
    note: "失敗したら、すぐに知らせる"
  - label: "継続的デリバリーの場合: いつでも出せる状態にする(出すのは人が決める)"
    note: "テストを通ったものを、リリース可能な状態で用意する(出すのは人が決める)"
  - label: "継続的デプロイの場合: テストを通れば自動で本番へ出す"
    note: "テストを通れば、自動で本番へ公開する"
visual:
  kind: compare
  question: pushした変更は、どこまで自動で進む?
  columns:
    - id: ci
      label: CI
      tag: 統合とテスト
      tone: blue
      units:
        count: 4
        cols: 2
        label: 進む工程(push→テスト→出せる状態→本番)
    - id: delivery
      label: 継続的デリバリー
      tag: 出す判断は人
      tone: amber
      units:
        count: 4
        cols: 2
        label: 進む工程(push→テスト→出せる状態→本番)
    - id: deploy
      label: 継続的デプロイ
      tag: 本番まで自動
      tone: green
      units:
        count: 4
        cols: 2
        label: 進む工程(push→テスト→出せる状態→本番)
  steps:
    - short: push
      cells:
        ci:
          lit: 1
          order: row
          text: 変更をpush
        delivery:
          lit: 1
          order: row
          text: 変更をpush
        deploy:
          lit: 1
          order: row
          text: 変更をpush
      verdict: 出発点は同じ。コードの変更をリポジトリへ送る
    - short: CI
      cells:
        ci:
          lit: 2
          order: row
          text: ビルドとテストを自動実行
        delivery:
          lit: 2
          order: row
          text: ビルドとテストを自動実行
        deploy:
          lit: 2
          order: row
          text: ビルドとテストを自動実行
      verdict: ○ CIはここまで。統合した変更が壊れていないか自動で確かめる
    - short: 結果通知
      cells:
        ci:
          lit: 2
          order: row
          text: 失敗したらすぐ知らせる
          mark: good
        delivery:
          lit: 2
          order: row
          text: 失敗したらすぐ知らせる
        deploy:
          lit: 2
          order: row
          text: 失敗したらすぐ知らせる
      verdict: テスト結果をすぐ知らせるのがCIの役目。本番へはまだ出ない
    - short: デリバリー
      cells:
        ci:
          lit: 2
          order: row
          text: ここで止まる。リリースは手作業
          mark: fair
        delivery:
          lit: 3
          order: row
          text: いつでも出せる状態で用意
          note: 出すのは人が決める
          mark: good
        deploy:
          lit: 3
          order: row
          text: いつでも出せる状態で用意
      verdict: △ 継続的デリバリーは出せる状態まで自動化し、最終判断は人が行う
    - short: デプロイ
      cells:
        ci:
          lit: 2
          order: row
          text: 本番反映は範囲外
          mark: fair
        delivery:
          lit: 3
          order: row
          text: 承認待ちで止まる
          mark: fair
        deploy:
          lit: 4
          order: row
          text: 承認なしで自動で本番へ
          mark: good
      verdict: ○ 継続的デプロイだけが本番まで自動。CDの2つの意味の違いはここ
  summary:
    columns:
      - CI
      - 継続的デリバリー
      - 継続的デプロイ
    rows:
      - label: 自動化の範囲
        cells:
          - ビルドとテスト
          - 出せる状態まで
          - 本番反映まで
      - label: 人の承認
        cells:
          - —
          - 必要
          - 不要
    note: 「CD」と言うときは、デリバリーかデプロイかをチームで揃えておく。
tips:
  - 「CD導入」と言う前に、本番反映に承認を挟むかをチームで明文化すると認識のズレを防げる
  - CIだけ整えてリリース手作業が残ると頻度のボトルネックになるため、次は成果物の転送から自動化するとよい
  - 個人開発のように影響範囲が小さいなら、承認なしの継続的デプロイまで進めても運用が軽くなる
---

## 概要

CI(継続的インテグレーション、[CIパイプラインの基本ステージ](/foundations/ci-pipeline-basics)参照)は、コードの変更を頻繁に統合し、ビルド・テストを自動実行するプラクティス。CD(継続的デリバリー/デプロイ)は、そのさらに先、テストを通過した変更を実際の環境へリリースする工程までを自動化するプラクティス。「CI/CD」とまとめて語られることが多いが、指している範囲は異なる。

## 基礎文法

```
コード変更 → [CI: ビルド・テスト] → [CD: デプロイ]
```

- **継続的デリバリー**: リリース可能な状態まで自動化するが、実際に本番へ反映する最終判断は人が行う
- **継続的デプロイ**: テストを通過した変更を、人の承認なしに自動的に本番環境まで反映する

## つまずきやすい点

- 「継続的デリバリー」と「継続的デプロイ」は似た言葉だが、「本番反映に人の承認を挟むかどうか」という重要な違いがある。この区別を曖昧にしたまま「CD」という言葉を使うと、チーム内で「自動的に本番へ反映されるのか、承認が必要なのか」の認識にズレが生じることがある
- CIだけを導入してCDを整備していない場合、テストが通ってからリリースまでの手動作業(ビルド成果物の転送、サーバーの再起動等)が残り続け、リリース頻度のボトルネックになりやすい
- 本図鑑の実際のデプロイフロー(GitHubへのpush→Vercelでの自動ビルド・デプロイ)は、承認ステップを挟まない継続的デプロイに近い運用の一例。プロジェクトの性質(個人開発か、多人数でのミッションクリティカルなシステムか)によって、どこまで自動化するかの判断は変わる

## 実装例(コード)

```yaml
# CDまで含めたパイプラインの例(概念的なコード)
jobs:
  test:
    steps: [checkout, install, test]
  deploy:
    needs: test
    if: github.ref == 'refs/heads/main'
    steps: [build, deploy-to-production]
```
