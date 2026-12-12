---
name: "GitHub Actionsのワークフローの基礎"
category: Framework
subcategory: "テスト・CI"
summary: "リポジトリ内の YAML ファイルに「いつ・どこで・何を実行するか」を書くと、push などをきっかけに、テストやビルドを自動で実行できる。"
claim: "ワークフローは、きっかけ(on)・ジョブ(jobs)・手順(steps)の3段で書く。"
operationSteps:
  - label: "YAMLファイルを置く"
    note: "`.github/workflows/` の下に、ファイル(例: ci.yml)を作る。リポジトリに含めてコミットする"
  - label: "きっかけ(on)を決める"
    note: "`on: [push, pull_request]` のように、実行するタイミングを書く"
  - label: "ジョブと実行環境を決める"
    note: "`jobs:` の下にジョブを書き、`runs-on: ubuntu-latest` で、実行するマシンの種類を選ぶ"
  - label: "手順(steps)を並べる"
    note: "`uses:` で、ほかの人が作った部品(例: コードの取得)を呼び、`run:` でコマンドを実行する"
  - label: "結果を確認する"
    note: "GitHub の Actions タブに、各手順のログと成否が表示される。既定では、失敗した手順より後の手順はスキップされる"
quiz:
  - question: "ワークフローの YAML ファイルは、どこに置くか"
    choices:
      - "リポジトリの docs/"
      - ".github/workflows/"
      - "リポジトリの .git/"
    answer: 1
    explanation: "GitHub は、.github/workflows/ の下のYAMLファイルを、ワークフローとして読み込む。"
visual:
  kind: tree
  mode: tree
  question: YAMLの3段(on・jobs・steps)は、どう実行される?
  valueLabel: 書く内容
  items:
    - id: wf
      label: ci.yml
      tag: workflow
    - id: 'on'
      label: 'on'
      parent: wf
      tag: きっかけ
    - id: job
      label: testジョブ
      parent: wf
      tag: job
    - id: runner
      label: ubuntu-latest
      parent: job
      tag: runner
    - id: s1
      label: checkout
      parent: job
      tag: uses
    - id: s2
      label: setup-node
      parent: job
      tag: uses
    - id: s3
      label: npm test
      parent: job
      tag: run
  steps:
    - short: YAMLを置く
      reveal:
        - wf
      values:
        wf: .github/workflows/ci.yml
      focus:
        - wf
      verdict: .github/workflows/の下に置いてコミットすると読み込まれる
    - short: onを決める
      reveal:
        - 'on'
      values:
        'on': push / pull_request
      focus:
        - 'on'
      verdict: いつ実行するかをonに書く。pushとPRがきっかけになる
    - short: ジョブと環境
      reveal:
        - job
        - runner
      values:
        job: jobs.test
        runner: runs-on
      focus:
        - job
        - runner
      verdict: ジョブごとに新しいマシンが用意され、ファイルは引き継がれない
    - short: stepsを並べる
      reveal:
        - s1
        - s2
        - s3
      values:
        s1: actions/checkout@v4
        s2: 'node-version: 22'
        s3: npm ci && npm test
      focus:
        - s1
        - s3
      verdict: usesで部品を呼び、runでコマンドを実行する。順に上から動く
    - short: 結果を確認
      state:
        s3: done
      focus:
        - job
      verdict: ○ Actionsタブに各手順のログと成否が出る。既定では失敗した手順より後はスキップされる
  summary: きっかけ(on)・ジョブ(jobs)・手順(steps)の3段で書く。秘密の値はYAMLに書かずSecretsに登録する。
  legend:
    - key: done
      label: 成功
      tone: green
      mark: 済
tips:
  - インデントずれで読み込まれないことが多いため、YAMLの字下げはエディタの補助で揃えるとよい
  - ジョブ間でファイルを渡す必要があるときは、成果物のアップロードを使う前提で設計する
  - usesの部品は版を固定し、APIキーはSecretsに登録してYAMLに直接書かない
---

## 概要

**GitHub Actions**は、GitHubのリポジトリで動くCI/CDの仕組み([CIパイプラインの基本ステージ](/foundations/ci-pipeline-basics))。やることを**ワークフロー**というYAMLファイルに書いておくと、pushやプルリクエストなどの出来事(イベント)をきっかけに、GitHubが用意したマシン上で自動実行する。結果はプルリクエストにも表示されるので、テストを通らないコードの混入を防げる。

## 基礎文法

```yaml
# .github/workflows/ci.yml
name: CI
on:
  push:
    branches: [main]
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4      # コードを取得する
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci                    # 依存関係をインストールする
      - run: npm test                  # テストを実行する
```

| 用語 | 意味 |
| --- | --- |
| workflow | 1つのYAMLファイルで定義する自動処理 |
| job | 同じマシン上で行う、手順のまとまり。ジョブどうしは、既定で並行して動く |
| step | ジョブ内の1つの手順。`uses`(部品)か`run`(コマンド) |
| runner | ジョブを実行するマシン(`runs-on`で選ぶ) |

## つまずきやすい点

- YAMLはインデント(字下げ)が意味を持つ。字下げがずれると、ワークフローが読み込まれない
- ジョブごとに、新しいマシンが用意される。ジョブをまたいで、ファイルは引き継がれない(必要なら、成果物のアップロードなどを使う)
- `uses:`で指定する部品のバージョン(`@v4`)は、更新される。使う前に、公式の最新の案内を確認する。重要なワークフローでは、版を固定する
- 秘密の値(APIキーなど)は、YAMLに直接書かず、リポジトリの Secrets に登録して参照する([シークレット管理の基礎](/foundations/secrets-management-basics))

## 実装例(コード)

```yaml
name: Lint and Test
on: [pull_request]

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: echo "ここで lint や test を実行する"
      - run: |
          echo "複数行の"
          echo "コマンドも書ける"
```
