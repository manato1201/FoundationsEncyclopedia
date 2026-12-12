---
name: Takeシステムの基礎
category: DCC
subcategory: Houdini
summary: 同じシーンから、パラメータの異なる複数のバリエーションを切り替えて管理できる仕組み。
operationSteps:
  - label: "バリエーションを決める"
    note: "同じシーンで、変えたい設定(色・配置・表示など)を決める"
  - label: "新しいTakeを作る"
    note: "Takeを作って、名前を付ける"
  - label: "Takeの中で値を変える"
    note: "そのTakeでだけ、変更したパラメーターを記録する"
  - label: "Takeを切り替える"
    note: "切り替えると、そのTakeの設定が、シーンに反映される"
  - label: "書き出しやレンダリングに使う"
    note: "Takeごとに、別の結果を書き出す"
visual:
  kind: compare
  question: 色違いのバリエーションは、1つのシーンでどう持つ?
  columns:
    - id: main
      label: Main Take
      tag: 基準
      tone: gray
      units:
        count: 2
        cols: 2
        label: 設定の数
    - id: ta
      label: Take A
      tag: 差分
      tone: pink
      units:
        count: 2
        cols: 2
    - id: tb
      label: Take B
      tag: 差分
      tone: blue
      units:
        count: 2
        cols: 2
    - id: tc
      label: Take C
      tag: 差分
      tone: green
      units:
        count: 2
        cols: 2
  steps:
    - short: 決める
      cells:
        main:
          lit: 2
          order: all
          text: 色・大きさの基準
        ta:
          lit: 0
          order: all
          text: まだ無い
        tb:
          lit: 0
          order: all
          text: まだ無い
        tc:
          lit: 0
          order: all
          text: まだ無い
      verdict: 変えたい設定は色と大きさ。基準はMain Take
    - short: Take作成
      cells:
        main:
          lit: 2
          order: all
          text: 基準のまま
        ta:
          lit: 0
          order: all
          text: Take Aを作成
        tb:
          lit: 0
          order: all
          text: Take Bを作成
        tc:
          lit: 0
          order: all
          text: Take Cを作成
      verdict: バリエーションごとにTakeを作って名前を付ける
    - short: 差分を記録
      cells:
        main:
          lit: 2
          order: all
          text: 基準のまま
        ta:
          lit: 1
          order: all
          text: 色だけ赤に変更
          mark: good
        tb:
          lit: 1
          order: all
          text: 色だけ青に変更
          mark: good
        tc:
          lit: 1
          order: all
          text: 大きさだけ2倍
          mark: good
      verdict: 各Takeは基準からの差分1つだけを記録する
    - short: 切り替え
      cells:
        main:
          lit: 2
          order: all
          text: 基準のまま
        ta:
          lit: 1
          order: all
          text: 赤が反映される
          mark: good
        tb:
          lit: 1
          order: all
          text: 青が反映される
          mark: good
        tc:
          lit: 1
          order: all
          text: 2倍が反映される
          mark: good
      verdict: 切り替えると、基準設定にそのTakeの差分が上書きされて出る
    - short: 書き出し
      cells:
        main:
          lit: 2
          order: all
          text: 基準を書き出す
        ta:
          lit: 1
          order: all
          text: 赤版を書き出す
          mark: good
        tb:
          lit: 1
          order: all
          text: 青版を書き出す
          mark: good
        tc:
          lit: 1
          order: all
          text: 2倍版を書き出す
          mark: good
      verdict: ○ 1ファイルのまま、Takeごとに別の結果を出せる
  summary: Takeは完全な複製ではなく差分。基準の変更は、上書きしていない項目だけ全Takeに伝わる点に注意。
tips:
  - Take名には変更内容を入れておくと、増えたときにどれが何か迷わない
  - Main Take側を直す前に、上書きしていない項目の変更が全Takeへ伝わってよいか確かめる
  - 長期管理するバリエーションは、Take任せにせずバージョン管理と組み合わせる
---

## 概要

Takeシステムは、同じHoudiniシーンの中で、特定のパラメータだけを変更した複数の「バリエーション(Take)」を作成・切り替えできる機能。同じアセットの色違い・サイズ違いのバリエーションを1つのファイルで管理したい場合や、レンダリング設定違いの比較検討をしたい場合に使われる。

## 基礎文法

Takeシステムの基本的な考え方:

```
Main Take(基準となる設定)
  ├── Take A: マテリアルの色を赤に変更
  ├── Take B: マテリアルの色を青に変更
  └── Take C: スケールを2倍に変更
```

- 各Takeは、基準(Main Take)からの「差分」だけを記録する
- 現在アクティブなTakeを切り替えると、そのTakeで上書きされたパラメータの値が反映される

## つまずきやすい点

- Takeは「差分」を記録する仕組みであるため、基準となるMain Take側のパラメータを後から変更すると、その変更が全てのTakeに影響することがある。「Takeごとに完全に独立した設定を持っている」という誤解をすると、意図しない箇所まで変更が伝播してしまう
- Takeシステムはシーン内で完結する仕組みであり、複数の独立したシーンファイル間でのバージョン管理とは異なる目的を持つ。「多数のアセットバリエーションを長期的に管理したい」場合は、[バージョン管理](/foundations/git-branch-workflow)や専用のアセット管理システムと組み合わせる設計を検討する必要がある
- 複雑なシーンで多数のTakeを作成すると、どのTakeがどのパラメータを変更しているかを把握しにくくなる。Take名や説明を明確に付けておく運用上の工夫が重要になる

## 実装例(コード)

このエントリはシーン管理の仕組みが主題のため、コード例の代わりに上記の構成図で概念を整理しています。
