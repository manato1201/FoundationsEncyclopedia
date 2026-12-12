---
name: VOP(Vector Operator)ネットワークの基礎
category: DCC
subcategory: Houdini
summary: VEXコードを直接書く代わりに、ノードを繋いで同等の計算をビジュアルに構築する仕組み。
operationSteps:
  - label: VOPネットワークを作成する
    note: SOP内にAttribute VOP等のノードを配置する
  - label: パラメータノードを配置する
    note: 外部から調整したい値(振幅等)を入力として用意する
  - label: 計算ノードを繋ぐ
    menuPath: "Sine、Add 等"
    note: 目的の計算をノードの組み合わせで表現する
  - label: 出力ノードへ接続する
    note: 計算結果をアトリビュート(変位量等)として出力する
visual:
  kind: nodes
  question: VEXの式をノードで組むと、値の流れはどうなる?
  legend:
    - key: calc
      label: 計算ノード
      tone: blue
      mark: 算
    - key: out
      label: 出力
      tone: green
      mark: 出
  nodes:
    - id: amp
      label: Parameter
      col: 0
      inputs: []
      outputs:
        - amplitude
      tag: INPUT
    - id: time
      label: Global
      col: 0
      inputs: []
      outputs:
        - Time
      tag: INPUT
    - id: sine
      label: Sine
      col: 1
      inputs:
        - x
      outputs:
        - sin
    - id: add
      label: Multiply
      col: 2
      inputs:
        - a
        - b
      outputs:
        - product
    - id: output
      label: Output
      col: 3
      inputs:
        - displacement
      outputs: []
      tag: OUTPUT
  steps:
    - short: ネットワーク
      show:
        - amp
        - time
      values:
        amp.amplitude: '0.5'
        time.Time: t
      verdict: Attribute VOPの中に、入力を用意する
    - short: パラメータ
      show:
        - sine
        - add
      state:
        sine: calc
        add: calc
      values:
        amp.amplitude: 振幅 0.5
      focus:
        - amp
      verdict: 外から調整したい振幅をParameterとして出す
    - short: つなぐ
      show:
        - output
      connect:
        - l1
        - l2
        - l3
      flow:
        - l2
        - l3
      focus:
        - sine
        - add
      verdict: Time→Sineの結果に振幅amplitudeを掛ける、と計算の順に線でつなぐ
    - short: 出力
      connect:
        - l4
      flow:
        - l1
        - l3
        - l4
      state:
        output: out
      values:
        output.displacement: 変位量
      focus:
        - output
      verdict: ○ 結果が変位量として出力される。VEXと同じ計算
  summary: VOPはVEXをノードで書く表現。内部ではVEXにコンパイルされる。
  edges:
    - id: l1
      from: amp.amplitude
      to: add.a
    - id: l2
      from: time.Time
      to: sine.x
    - id: l3
      from: sine.sin
      to: add.b
    - id: l4
      from: add.product
      to: output.displacement
tips:
  - ノードが増えて見通しが悪くなったら、SnippetノードにVEXを書く形も検討する
  - ループや入れ子の分岐は、無理にノード化せずVEXで書く方が素直な場合がある
  - 見た目の分かりやすさと計算の速さは別物なので、重い処理は実測で確かめる
---

## 概要

VOP(Vector Operator)ネットワークは、[VEXの基礎](/foundations/houdini-vex-basics)で扱ったコードベースの計算を、ノードベースのビジュアルプログラミングで組み立てる仕組み。内部的にはVOPネットワークもVEXコードにコンパイルされて実行されるため、両者は「同じ計算を異なる表現方法で書いている」関係にある。

## 基礎文法

典型的なVOPネットワークの構成:

```
[Global: Time] --> [Sine] --\
[Parameter: amplitude] ------> [Multiply] --> [Output: displacement]
```

- 各ノードは1つの計算(数式、条件分岐、ベクトル演算等)を表す
- ノード同士を線で繋ぐことで、データの流れ(計算の順序)を構築する

## つまずきやすい点

- 複雑な計算をVOPネットワークだけで組もうとすると、ノード数が膨大になり、全体の見通しが悪くなることがある。ある程度複雑なロジックは、VOPの中に「Snippet」ノード(その場でVEXコードを直接書けるノード)を挟んで表現する方が効率的な場合も多い
- VOPとVEXは相互に変換できるが、完全に1対1で対応するわけではない。複雑な制御構造(ループ、条件分岐の入れ子)は、VEXコードで書いた方が素直に表現できることがある
- ノードエディタでの見た目の分かりやすさと、実際の計算効率は必ずしも一致しない。同じ結果を得るための複数のノード構成がある場合、パフォーマンスを重視するなら実際に計算コストを比較検討する必要がある

## 実装例(コード)

このエントリはビジュアルなノード構築が主題のため、コード例の代わりに上記の構成図で仕組みを説明しています。
