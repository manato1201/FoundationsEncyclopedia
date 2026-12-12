---
name: CIパイプラインの基本ステージ
category: Framework
subcategory: テスト・CI
masteryBadge: next
summary: コードのpushをきっかけに、lint・型チェック→テスト→ビルドを自動実行する仕組みの基本構成。
operationSteps:
  - label: "コードをpushする"
    note: "pushやプルリクエストが、パイプラインのきっかけになる"
  - label: "環境を用意する"
    note: "実行用の環境を作り、依存を取得する"
  - label: "lint・型チェックする"
    note: "lintと型チェックで静的な誤りを確かめる"
  - label: "テストを実行する"
    note: "自動テストで壊れていないか確かめる"
  - label: "ビルド・成果物を作る"
    note: "テストを通ってから本番用にビルドし、成果物を作る"
  - label: "結果を通知する"
    note: "成功か失敗かを、開発者へ知らせる"
visual:
  kind: sequence
  question: pushしたコードは、どの順で確かめられる?
  legend:
    - key: push
      label: きっかけ
      tone: blue
      mark: →
    - key: work
      label: 自動実行
      tone: cyan
      mark: 実
    - key: ok
      label: 成功
      tone: green
      mark: ○
  actors:
    - id: dev
      label: 開発者
    - id: repo
      label: リポジトリ
    - id: runner
      label: CI実行環境
      note: 原則として使い捨て
  messages:
    - id: push
      from: dev
      to: repo
      label: push / PR作成
      key: push
    - id: checkout
      from: runner
      to: repo
      label: チェックアウト
      note: 最新コードを取得
      key: work
    - id: deps
      from: runner
      to: runner
      label: 依存を取得(npm install等)
      key: work
    - id: build
      from: runner
      to: runner
      label: lint・型チェック
      key: work
    - id: test
      from: runner
      to: runner
      label: 単体・結合テスト実行
      key: work
    - id: artifact
      from: runner
      to: runner
      label: ビルド・成果物を作成
      note: テスト通過後
      key: ok
    - id: notify
      from: runner
      to: dev
      label: 成功/失敗を通知
      key: ok
  steps:
    - short: push
      send:
        - push
      verdict: pushやプルリクエストがパイプラインのきっかけになる
    - short: 環境を用意
      send:
        - checkout
        - deps
      verdict: 実行環境を作り、最新コードと依存を取得する
    - short: lint・型チェック
      send:
        - build
      verdict: lintと型チェックで静的な誤りを確かめる
    - short: テスト
      send:
        - test
      verdict: 自動テストで壊れていないか確かめる。flakyな失敗は信頼を失う
    - short: ビルド・成果物
      send:
        - artifact
      state:
        runner: ok
      verdict: ○ テストを通ってから本番用にビルドし、成果物を作る
    - short: 通知
      send:
        - notify
      verdict: ○ 成功か失敗かを開発者へ知らせる。手動の確認漏れを減らす
  summary: pushをきっかけに、環境用意→lint・型チェック→テスト→ビルド・成果物→通知を自動で回す。直列で遅いなら並列化とキャッシュを検討する。
tips:
  - CIでだけ落ちたら、まずNodeの版・環境変数・パス区切りなど実行環境の差を疑うとよい
  - たまに落ちるテストは放置せず、その場で直すか切り離してCIへの信頼を守る
  - 待ち時間が長くなったら、ステージの並列化と依存キャッシュから手を付けると効く
---

## 概要

CI(継続的インテグレーション)パイプラインは、コードの変更がリポジトリにpushされるたびに、ビルド・テスト・(必要なら)デプロイを自動実行する仕組み。手動での確認漏れを減らし、変更を早い段階で検証できるようにする。

## 基礎文法

典型的なパイプラインのステージ構成:

1. **チェックアウト**: リポジトリの最新コードを取得する
2. **依存関係のインストール**: `npm install`のようなパッケージ取得
3. **Lint/型チェック**: `eslint`・`tsc --noEmit`のような静的検査
4. **テスト**: 単体テスト・結合テストの実行
5. **ビルド**: `next build`のような本番用ビルド
6. **デプロイ(任意)**: ビルド成果物を実際の環境へ配置

## つまずきやすい点

- ローカルでは通るのにCI上だけ失敗する場合、Node.jsのバージョン差・環境変数の未設定・OS依存のパス区切り文字の違いなど、実行環境の差異が原因であることが多い
- テストが不安定(flaky)な状態を放置すると、失敗が「本当のバグ」なのか「たまたま落ちただけ」なのか区別できなくなり、CIへの信頼が失われていく
- パイプラインの各ステージを並列化・キャッシュ化せずに全て直列実行すると、変更のたびに待たされる時間が長くなり開発体験を損なう

## 実装例(コード)

```yaml
# .github/workflows/ci.yml の簡略例
jobs:
  build:
    steps:
      - uses: actions/checkout@v4
      - run: npm install
      - run: npm run lint
      - run: npx tsc --noEmit
      - run: npm test
      - run: npm run build
```
