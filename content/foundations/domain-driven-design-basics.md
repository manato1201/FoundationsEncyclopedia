---
name: "ドメイン駆動設計(DDD)の基礎"
category: "IT知識"
subcategory: "ソフトウェア工学・開発プロセス"
summary: "業務領域(ドメイン)の言葉とルールを中心に設計する考え方。境界づけられたコンテキストで同じ言葉の意味の違いを切り分ける。"
operationSteps:
  - label: "業務の言葉を集める"
    note: "現場で使われる用語をそのまま拾う"
  - label: "境界づけられたコンテキストを引く"
    note: "同じ言葉の意味が変わる所で区切る"
  - label: "エンティティと値オブジェクトを分ける"
    note: "同一性で追うか、値で比べるか"
  - label: "集約で守るルールを決める"
    note: "整合性を保つ単位を決める"
  - label: "ユビキタス言語をコードに使う"
    note: "会話・文書・コードで同じ言葉を使う"
visual:
  kind: graph
  question: 同じ「商品」は、部署ごとに何を持つものになる?
  legend:
  - key: sales
    label: 販売の意味
    tone: blue
    mark: 販
  - key: stock
    label: 在庫の意味
    tone: amber
    mark: 庫
  - key: ship
    label: 配送の意味
    tone: green
    mark: 配
  nodes:
  - id: sales
    label: 販売
    x: 16
    y: 45
  - id: price
    label: 価格
    x: 8
    y: 12
  - id: sellable
    label: 販売可否
    x: 24
    y: 78
  - id: stock
    label: 在庫
    x: 50
    y: 45
  - id: qty
    label: 数量
    x: 42
    y: 12
  - id: place
    label: 保管場所
    x: 58
    y: 78
  - id: ship
    label: 配送
    x: 84
    y: 45
  - id: weight
    label: 重量
    x: 76
    y: 12
  - id: size
    label: サイズ
    x: 92
    y: 78
  - id: order
    label: 注文
    x: 16
    y: 92
  - id: detail
    label: 明細
    x: 38
    y: 92
  edges:
  - from: sales
    to: price
  - from: sales
    to: sellable
  - from: stock
    to: qty
  - from: stock
    to: place
  - from: ship
    to: weight
  - from: ship
    to: size
  - from: order
    to: detail
  steps:
  - short: 言葉を集める
    nodes:
      sales: sales
      price: sales
      sellable: sales
    focus:
    - sales
    - price
    - sellable
    verdict: 販売の集まりでは「商品」は価格と販売可否を持つもの
  - short: 境界を引く
    nodes:
      stock: stock
      qty: stock
      place: stock
      ship: ship
      weight: ship
      size: ship
    focus:
    - sales
    - stock
    - ship
    verdict: 在庫では数量と保管場所、配送では重量とサイズ。意味が変わる所で境界を引く
  - short: 型を分ける
    nodes:
      order: sales
    focus:
    - order
    - weight
    notes:
      order: 同一性で追う
      weight: 値で比べる
    verdict: 注文は同一性で追うエンティティ、重量は値で比べる値オブジェクトに分ける
  - short: 集約
    nodes:
      detail: sales
    edges:
      order>detail: sales
    focus:
    - order
    - detail
    notes:
      detail: 合計金額のルール
    verdict: 注文とその明細は、合計金額のルールを集約の中で守る
  - short: 言葉をそろえる
    focus:
    - sales
    - stock
    - ship
    verdict: ○ 会話・文書・コードで同じ言葉(ユビキタス言語)を使い続ける
  summary: 言葉の意味が変わる境界でモデルを分け、各コンテキスト内では言葉をそろえる。
tips:
  - "同じ名詞で部署ごとに説明が食い違ったら、コンテキストの境界の候補として記録する"
  - "値オブジェクトは不変にして等値比較にすると、金額や住所の取り違えが減る"
  - "小さなCRUDだけの領域に集約を持ち込むと、かえって変更が重くなることがある"
---

## 概要

ドメイン駆動設計(DDD)は、ソフトウェアが扱う業務領域(ドメイン)の言葉とルールを中心に据えて設計する考え方。技術的な都合でモデルを決めるのではなく、業務の専門家と開発者が同じ言葉(ユビキタス言語)でモデルを育てることを重視する。

## 仕組み

- **境界づけられたコンテキスト**: モデルと言葉の意味が一貫する範囲。同じ「商品」でも販売では価格、在庫では数量、配送では重量が中心になるため、コンテキストごとに別のモデルを持つ
- **エンティティ**: IDなどの同一性で追うもの。属性が変わっても同じものとして扱う(例: 注文)
- **値オブジェクト**: 値そのもので比べるもの。金額や住所のように、同じ値なら交換可能で、通常は不変にする
- **集約**: 整合性のルールを守る単位。外部からは集約ルート経由でのみ内部を変更し、不変条件(例: 注文合計は明細の和)を保つ

## つまずきやすい点

- 全部署共通の万能な「商品」クラスを作ろうとすると、どの部署のルールも中途半端になる。境界で分けるのが要点
- DDDは複雑な業務ルールがある領域で効く。単純な登録・一覧だけの画面に集約やコンテキスト分割を持ち込むと過剰設計になりやすい
- 用語集を作って終わりではなく、コードのクラス名・メソッド名まで同じ言葉にそろえて初めて効く

## 実装例(コード)

値オブジェクトの例。金額は通貨とセットで不変にし、値で比較する。

```python
from dataclasses import dataclass

@dataclass(frozen=True)
class Money:
    amount: int
    currency: str = "JPY"

    def add(self, other: "Money") -> "Money":
        if self.currency != other.currency:
            raise ValueError("currency mismatch")
        return Money(self.amount + other.amount, self.currency)

print(Money(300).add(Money(200)))  # Money(amount=500, currency='JPY')
print(Money(500) == Money(500))    # True
```
