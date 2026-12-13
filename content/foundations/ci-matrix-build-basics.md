---
name: "CIのマトリクスビルドの基礎"
category: Framework
subcategory: テスト・CI
summary: "OSや言語バージョンの組み合わせごとに、同じテストを並行して実行する仕組み。環境差による不具合を早く見つける。"
operationSteps:
  - label: "組み合わせの軸を決める"
    note: "例:OSが3種類、言語バージョンが3種類"
  - label: "組み合わせの数だけジョブが作られる"
    note: "3×3で9個のジョブになる"
  - label: "各ジョブが並行に実行される"
    note: "待ち時間は最も遅いジョブで決まる"
  - label: "特定の組み合わせだけ失敗する"
    note: "環境差による不具合の場所が特定できる"
visual:
  kind: grid
  question: "環境の組み合わせは、全部でいくつになる?"
  legend:
    - { key: pass, label: "合格", tone: green, mark: "○" }
    - { key: fail, label: "失敗", tone: pink, mark: "×" }
  rows: ["Linux", "macOS", "Windows"]
  cols: ["言語3.11", "言語3.12", "言語3.13"]
  rowLabel: "OS"
  colLabel: "バージョン"
  steps:
    - focus: ["0,0"]
      short: "軸を決める"
      verdict: "OSが3種類、言語バージョンが3種類の組み合わせを考える"
    - callout: { value: "3×3 = 9", label: "ジョブの数" }
      short: "ジョブ生成"
      verdict: "組み合わせの数だけ、3×3で9個のジョブが作られる"
    - cells:
        "0,0": pass
        "0,1": pass
        "0,2": pass
        "1,0": pass
        "1,1": pass
        "1,2": pass
        "2,0": pass
        "2,1": pass
      short: "並行実行"
      verdict: "各ジョブは並行に進む。待ち時間は最も遅いもので決まる"
    - cells:
        "2,2": fail
      focus: ["2,2"]
      short: "1つだけ失敗"
      verdict: "△ Windowsと言語3.13の組み合わせだけが失敗し、環境差の場所が分かる"
  summary: "軸の組み合わせを並行に試すことで、環境差による不具合を、場所を特定した形で見つけられる。"
tips:
  - "軸を増やすとジョブ数が掛け算で増えるため、実際に支える組み合わせに絞る"
  - "特定の組み合わせだけ除外したり追加したりできる設定で、無駄な実行を減らす"
  - "失敗を許容する組み合わせは、理由を書いたうえで明示的に指定する"
---

## 概要

マトリクスビルドは、OSや言語バージョンなどの軸の組み合わせごとに、同じビルドやテストを並行実行するCIの仕組み。「自分の環境では動くが、別の環境では動かない」問題を、組み合わせを特定した形で見つけられる。

## 仕組み

- 軸と値を定義すると、その直積の数だけジョブが作られる。3種類×3種類なら9個
- 各ジョブは独立した環境で並行に実行され、結果が組み合わせごとに報告される
- 特定の組み合わせの除外や追加、失敗を許容する指定などができる場合が多い
- 待ち時間は最も遅いジョブで決まるため、並行数は実行基盤の上限にも左右される

## つまずきやすい点

- 軸を安易に増やすとジョブ数が掛け算で膨らみ、費用と待ち時間が増える。実際に支える組み合わせに絞る
- 全組み合わせで同じテストを回す必要があるかは別問題。重いテストは代表的な組み合わせだけにする手もある
- 1つのジョブの失敗で全体が止まる設定だと、他の組み合わせの結果が見えない。最後まで実行させる設定を確認する

## 実装例(コード)

```yaml
# GitHub Actionsでの例
jobs:
  test:
    strategy:
      matrix:
        os: [ubuntu-latest, macos-latest, windows-latest]
        python: ["3.11", "3.12", "3.13"]
    runs-on: ${{ matrix.os }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: ${{ matrix.python }}
      - run: pip install pytest
      - run: pytest
```
