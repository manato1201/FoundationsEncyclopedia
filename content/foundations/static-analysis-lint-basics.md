---
name: 静的解析とLintの基礎
category: Framework
subcategory: テスト・CI
summary: プログラムを実行せずにコードを解析し、バグの兆候や規約違反を検出する手法。CIの早い段階で問題を止める。
operationSteps:
- label: コードを構文木にする
  note: ソースを解析し、構文木(AST)として構造を取り出す
- label: ルールで検査する
  note: 未使用の変数や危険な書き方などをルールで照合する
- label: 指摘を報告する
  note: 場所と理由を添えて、直し方の分かる形で報告する
- label: CIで自動実行する
  note: 変更のたびに自動で回し、重大な指摘でマージを止める
- label: ルールを育てる
  note: 誤検出や不要な指摘を見直し、チームの規約に合わせる
visual:
  kind: graph
  question: コードは実行せずに、どう検査される?
  directed: true
  legend:
  - { key: input, label: 入力, tone: blue, mark: 入 }
  - { key: check, label: 検査中, tone: amber, mark: 検 }
  - { key: found, label: 指摘あり, tone: pink, mark: 指 }
  - { key: done, label: 判定済み, tone: green, mark: 済 }
  nodes:
  - { id: src, label: ソース, x: 8, y: 50 }
  - { id: ast, label: 構文木, x: 32, y: 50 }
  - { id: rules, label: ルール, x: 56, y: 20 }
  - { id: report, label: 指摘, x: 56, y: 80 }
  - { id: ci, label: CI判定, x: 86, y: 50 }
  edges:
  - { from: src, to: ast }
  - { from: ast, to: rules }
  - { from: rules, to: report }
  - { from: report, to: ci }
  steps:
  - short: 構文木にする
    nodes: { src: input, ast: check }
    edges: { "src>ast": check }
    focus: [ast]
    verdict: 文字列のままではなく、構文木として構造を取り出す
  - short: ルールで検査
    nodes: { rules: check }
    edges: { "ast>rules": check }
    focus: [rules]
    verdict: 未使用変数や危険な書き方をルールと照合する
  - short: 指摘を報告
    nodes: { report: found }
    edges: { "rules>report": found }
    notes: { report: "3行目 print" }
    focus: [report]
    verdict: 場所と理由を添えて報告するので、直し方が分かる
  - short: CIで実行
    nodes: { ci: done }
    edges: { "report>ci": done }
    focus: [ci]
    verdict: 変更のたびに自動実行し、重大な指摘で止める
  - short: ルールを育てる
    nodes: { rules: done, report: done }
    focus: [rules]
    verdict: ○ 誤検出を見直し、指摘が信頼される状態を保つ
  summary: 実行せずに構文木をルールで検査するのが静的解析・Lint。速く回せるので、CIの入口で問題を止めるのに向く。
tips:
- 指摘が多すぎると無視されるため、重大なものから有効化すると定着しやすい。
- 自動修正できる指摘は、フォーマッタと役割を分けると競合しにくい。
- 型検査も静的解析の一種で、実行時エラーの一部を事前に防げる。
---

## 概要

**静的解析**は、プログラムを実行せずにコードを解析し、バグの兆候や規約違反を検出する手法。そのうち、書き方の規約や単純な誤りを指摘する道具が **Lint(リンター)** と呼ばれる。[CIパイプライン](/foundations/ci-pipeline-basics)の早い段階で回すことで、レビューやテストの前に機械的に止められる問題を減らす。

## 仕組み

- ソースコードを解析して構文木(AST)を作り、変数の定義と使用、関数の呼び出しなどの構造を取り出す
- ルールごとに構文木を走査し、未使用の変数・到達しないコード・危険なAPIの使用などを照合する
- 型検査も静的解析の一種で、型の不一致を実行前に検出する
- 指摘には場所と理由を付け、可能なものは自動修正も提示する

## 具体例

`import os` と書いたのに os を使っていない、デバッグ用の print が残っている、といった指摘は、実行しなくても構文木から判定できる。逆に「この入力で実際に落ちるか」は実行時の問題であり、[ファジング](/foundations/fuzz-testing-basics)やテストの担当になる。

## よくある誤解

- Lintを通ればバグが無いわけではない。検出できるのはルールに書かれた種類の問題だけ
- 指摘を全部有効化すれば良いわけではない。誤検出が多いと、重要な指摘まで無視されるようになる
- フォーマッタ(見た目の整形)とリンター(問題の検出)は役割が違う。両方を混同すると設定が競合しやすい

## 実装例(コード)

```python
import ast

src = "import os\nx = 1\nprint(x)\n"
tree = ast.parse(src)
for node in ast.walk(tree):
    if isinstance(node, ast.Call) and isinstance(node.func, ast.Name):
        if node.func.id == "print":
            print("print at", node.lineno)  # print at 3
```

## まとめ

静的解析とLintは、実行せずに構文木をルールで検査する速い安全網。指摘の信頼性を保つようルールを育て、テストやレビューと役割を分けることが要点。
