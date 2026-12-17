---
name: WrangleのRun Overの基礎(Houdini)
category: DCC
subcategory: Houdini
summary: "Attribute Wrangleのコードを、点・面・全体など、どの単位で何回実行するかを決める設定。"
operationSteps:
  - label: "ジオメトリの要素数を数える"
    note: "点・面がいくつあるかで、実行回数の見当を付ける"
  - label: "Pointsで点ごとに実行する"
    note: "@Pなど、点のアトリビュートを点ごとに読み書きする"
  - label: "PrimitivesとDetailを比べる"
    note: "面ごとと、全体で1回だけの実行の違いを確認する"
  - label: "目的に合う単位を選ぶ"
    note: "触りたいアトリビュートのクラスに合わせてRun Overを決める"
visual:
  kind: compare
  question: "同じWrangleでも、Run Overで何が変わる?"
  columns:
    - { id: points, label: "Points", tag: "点ごと", tone: blue, units: { count: 4, cols: 2, label: "実行回数" } }
    - { id: prims, label: "Primitives", tag: "面ごと", tone: violet, units: { count: 4, cols: 2, label: "実行回数" } }
    - { id: detail, label: "Detail", tag: "全体で1回", tone: green, units: { count: 4, cols: 2, label: "実行回数" } }
  steps:
    - short: "要素数"
      cells:
        points: { lit: 0, text: "四角い面には点が4つ" }
        prims: { lit: 0, text: "面は1つ" }
        detail: { lit: 0, text: "ジオメトリ全体は1つ" }
      verdict: "点4つ・面1つのジオメトリで、実行回数を比べる"
    - short: "Points"
      cells:
        points: { lit: 4, order: row, text: "4回実行。@Pを点ごとに動かせる" }
        prims: { lit: 0, text: "まだ実行していない" }
        detail: { lit: 0, text: "まだ実行していない" }
      verdict: "Pointsではコードが点の数だけ実行される"
    - short: "面と全体"
      cells:
        points: { lit: 4, order: all, text: "点ごと: 4回" }
        prims: { lit: 1, order: all, text: "面ごと: 1回。@primnumが使える" }
        detail: { lit: 1, order: all, text: "全体で1回だけ" }
      verdict: "Primitivesは面の数だけ、Detailは全体で1回だけ実行される"
    - short: "使い分け"
      cells:
        points: { lit: 4, order: all, mark: good, text: "位置や点の色を変える" }
        prims: { lit: 1, order: all, mark: good, text: "面の面積などを求める" }
        detail: { lit: 1, order: all, mark: good, text: "全体の集計を1回だけ行う" }
      verdict: "○ 触りたい値のクラスに合わせてRun Overを選ぶ"
  summary: "Run Overは実行の単位。点・面・全体のどれで回すかで、回数と使える変数が変わる。"
tips:
  - "@Pを動かしたいのに効かないときは、Run OverがPointsか確かめる"
  - "全体の集計を点ごとに繰り返すと無駄なので、Detailで1回に寄せる"
  - "@ptnumや@primnumは、対応するRun Overで意味を持つ番号だと意識する"
---

## 概要

Attribute Wrangleに書いたVEXコードは、ジオメトリの要素ごとに繰り返し実行される。その「どの単位で回すか」を決める設定がRun Over。点ごと(Points)、面ごと(Primitives)、頂点ごと(Vertices)、全体で1回だけ(Detail)などから選ぶ。[VEXの基礎](/foundations/houdini-vex-basics)の続きとして押さえる設定。

## 仕組み

- **Points**: 点の数だけ実行される。`@P`(位置)や点のアトリビュートの読み書き、`@ptnum`(点番号)が使える
- **Primitives**: 面(プリミティブ)の数だけ実行される。`@primnum`(面番号)や面のアトリビュートが中心になる
- **Vertices**: 頂点の数だけ実行される。面ごとに分かれた値(UVなど)を扱うときに使う
- **Detail**: ジオメトリ全体で1回だけ実行される。全体の集計や、Detailアトリビュートの作成に向く

## 具体例

点4つ・面1つの四角形で考えると、Pointsではコードが4回、Primitivesでは1回、Detailでは1回実行される。回数が同じでもPrimitivesとDetailは意味が違い、前者は「その面について」、後者は「ジオメトリ全体について」の処理になる。点の位置を上げるコードはPointsでなければ意図通りに働かない。

## よくある誤解

- 「コードが正しければRun Overは関係ない」わけではない。単位が違うと、触れるアトリビュートも実行回数も変わる
- Detailは「点が1つ」という意味ではなく、全体で1回だけという意味
- 集計のような全体の処理をPointsで回すと、同じ計算を点の数だけ繰り返す無駄が出る

## 実装例(コード)

```c
// Run Over: Points(点ごとに実行)
@P.y += 0.1;
```

```c
// Run Over: Primitives(面ごとに実行)
f@area = primarea(0, @primnum);
```

```c
// Run Over: Detail(全体で1回だけ実行)
i@point_count = npoints(0);
```

## まとめ

Run Overは「コードをどの単位で何回回すか」の設定。触りたいアトリビュートのクラスに合わせて選ぶことが、Wrangleを使いこなす第一歩になる。
