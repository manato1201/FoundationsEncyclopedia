---
name: "UMLクラス図の基礎"
category: "IT知識"
subcategory: "ソフトウェア工学・開発プロセス"
summary: "クラス同士の関係(継承・集約・コンポジション・関連)と多重度を図で表す記法。コードを書く前に構造の食い違いを見つけるために使う。"
operationSteps:
  - label: "登場するクラスを並べる"
    note: "名詞を拾って箱にする"
  - label: "継承を引く"
    note: "is-aの関係を白抜き三角で表す"
  - label: "集約とコンポジションを分ける"
    note: "部分が単独で生きられるかで決める"
  - label: "多重度を書く"
    note: "1対多などを線の端に書く"
  - label: "コードに落として照合する"
    note: "図と実装の対応を確かめる"
visual:
  kind: graph
  question: "注文まわりのクラスは、どんな関係でつながる?"
  legend:
    - { key: inherit, label: "継承(is-a)", tone: blue, mark: "継" }
    - { key: comp, label: "コンポジション", tone: pink, mark: "◆" }
    - { key: assoc, label: "関連", tone: green, mark: "関" }
  nodes:
    - { id: user, label: "User", x: 12, y: 25 }
    - { id: admin, label: "Admin", x: 12, y: 75 }
    - { id: order, label: "Order", x: 50, y: 25 }
    - { id: line, label: "OrderLine", x: 88, y: 25 }
    - { id: product, label: "Product", x: 88, y: 75 }
  edges:
    - { from: admin, to: user, label: "継承 △親へ" }
    - { from: user, to: order, label: "1対0..*" }
    - { from: order, to: line, label: "◆ 1対1..*" }
    - { from: line, to: product, label: "*対1" }
  directed: true
  steps:
    - short: "クラス"
      focus: [user, order, line, product, admin]
      verdict: "注文・明細・商品・利用者・管理者の5つを箱にする"
    - short: "継承"
      nodes: { admin: inherit, user: inherit }
      edges: { "admin>user": inherit }
      focus: [admin, user]
      verdict: "AdminはUserの一種(is-a)。矢印は親クラスへ向ける"
    - short: "集約・合成"
      nodes: { order: comp, line: comp }
      edges: { "order>line": comp }
      focus: [order, line]
      verdict: "明細は注文なしに存在しないのでコンポジション(黒菱形は全体のOrder側)"
    - short: "多重度"
      nodes: { product: assoc }
      edges: { "user>order": assoc, "line>product": assoc }
      focus: [user, order, line, product]
      verdict: "利用者1人に注文は0件以上、明細1件は商品1つを指す"
    - short: "照合"
      focus: [order, line]
      verdict: "○ 注文を消すと明細も消える実装になっているかコードで確かめる"
  summary: "継承・所有の強さ・多重度を分けて描くと、構造の食い違いがコード前に見える。"
tips:
  - "菱形は部分側ではなく全体側の端に置く。Order◆—OrderLineなら菱形はOrder側"
  - "多重度の0許容を書き忘れると、NULL可否の食い違いが実装で噴き出しやすい"
  - "多重度は線の両端に書き、どちらの端の数か読み違えないようにする"
---

## 概要

UMLクラス図は、クラス(型)同士の静的な関係を箱と線で表す記法。属性やメソッドを箱の中に書き、線の種類と端の記号で関係の意味を区別する。設計の議論や既存コードの読み解きで、構造の食い違いを早めに見つけるために使う。

## 仕組み

| 関係 | 記号 | 意味 | 例 |
| --- | --- | --- | --- |
| 継承(汎化) | 白抜き三角の矢印 | 子は親の一種(is-a) | Admin → User |
| コンポジション | 黒菱形 | 部分は全体なしに存在しない | Order ◆— OrderLine |
| 集約 | 白菱形 | 部分は単独でも存在できる | Team ◇— Member |
| 関連 | 実線 | 参照し合う | OrderLine — Product |

線の端には多重度を書く。`1`、`0..1`(あってもなくてもよい)、`*`(0以上)、`1..*`(1以上)などで、相手がいくつ結び付くかを表す。

## つまずきやすい点

- 集約とコンポジションを取り違えると、削除時の扱い(連鎖削除するか残すか)の設計がずれる
- 継承の矢印の向きは子から親へ。コードの `extends` の向きと同じ向きに引く
- 全クラス・全属性を描くと読めなくなる。目的に合わせて省略するのが前提の記法である

## 実装例(コード)

図のコンポジションは、注文が明細の生成と破棄に責任を持つ形に対応する。

```python
class OrderLine:
    def __init__(self, product: str, qty: int):
        self.product = product
        self.qty = qty

class Order:
    def __init__(self):
        self.lines: list[OrderLine] = []  # 明細は注文の一部

    def add(self, product: str, qty: int) -> None:
        self.lines.append(OrderLine(product, qty))

order = Order()
order.add("pen", 2)
order.add("note", 1)
print([(line.product, line.qty) for line in order.lines])
# [('pen', 2), ('note', 1)]
```
