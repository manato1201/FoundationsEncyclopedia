---
name: k-meansクラスタリング
category: IT知識
subcategory: AI基礎
summary: 中心点への近さでデータをk個のグループに分け、中心を平均へ移すことを繰り返す教師なし学習。
claim: k-meansは、近い中心へ割り当て、中心を平均へ移す繰り返し。
operationSteps:
- label: 中心を置く
  note: k=2で、中心を2点に置く。点は左下と右上に集まっている
- label: 近い中心へ割り当てる
  note: 各点を、近い方の中心のグループに入れる
- label: 中心を平均へ移す
  note: グループ内の点の平均へ、中心を移す
- label: 割り当て直す
  note: 新しい中心で、もう一度近い方へ割り当てる
- label: 変化が止まったら終わる
  note: 割り当てが変わらなくなったら、その分け方を結果とする
quiz:
- question: k-meansで繰り返す操作はどれか
  choices:
  - 近い中心への割り当てと、中心の平均への移動
  - 正解ラベルとの比較と、重みの更新
  - 条件分岐の追加と、葉の削除
  answer: 0
  explanation: 割り当てと中心の更新を、変化が止まるまで繰り返す。
visual:
  kind: grid
  question: 点は、近い中心のグループにどう分かれる?
  rows:
  - y=3
  - y=2
  - y=1
  - y=0
  cols:
  - x=0
  - x=1
  - x=2
  - x=3
  legend:
  - key: a
    label: グループA
    tone: blue
    mark: A
  - key: b
    label: グループB
    tone: pink
    mark: B
  - key: center
    label: 中心
    tone: amber
    mark: 中
  steps:
  - short: 中心を置く
    values:
      3,0: 点
      3,1: 点
      2,0: 点
      0,2: 点
      0,3: 点
      1,3: 点
    cells:
      3,0: center
      0,3: center
    verdict: k=2で中心を左下と右上に置く。点は左下3点と右上3点に集まる
  - short: 割り当てる
    cells:
      3,1: a
      2,0: a
      0,2: b
      1,3: b
    verdict: 各点を近い中心へ割り当てる。左下3点がA、右上3点がBになった
  - short: 中心を移す
    cells:
      3,0: a
      0,3: b
      2,0: a
      1,3: b
      2,1: center
      1,2: center
    verdict: 中心をグループの平均へ移す(図の中心マスは移動方向の目安)。Aの平均は約(0.3,0.3)、Bは約(2.7,2.7)
  - short: 割り当て直す
    cells:
      3,1: a
      0,2: b
    focus:
    - 3,1
    - 0,2
    verdict: 新しい中心でも割り当ては同じ。分け方が安定した
  - short: 終わる
    focus:
    - 2,1
    - 1,2
    verdict: ○ 割り当てが変わらなくなったら終了。左下と右上の2グループが結果
  summary: 近い中心への割り当てと中心の平均への移動を繰り返し、左下3点と右上3点の2グループに分かれる。
  rowLabel: y座標
  colLabel: x座標
  approx: 中心マスは移動方向の目安
tips:
- k=2の分け方が目的に合うか、kを変えた結果と比べてから決める
- 初期中心(0,0)と(3,3)の置き方で結果が変わるため、複数回試して比べる
- 距離で分けるので、単位の違う特徴は尺度をそろえてから距離を測る
---

## 概要

**k-means**は、ラベルのないデータをk個のグループに分ける教師なし学習の代表例。各点を最も近い中心のグループへ割り当て、中心をグループ内の平均へ移す、という2つの操作を、割り当てが変わらなくなるまで繰り返す。顧客のセグメント分けなどに使われる。

## 仕組み

- k(グループ数)は人が決める。kを変えた結果を比べ、目的に合うものを選ぶ
- 距離で分けるため、特徴の尺度をそろえる前処理が効く
- 初期の中心の置き方で結果が変わるため、複数回試して良いものを選ぶ実装が多い

## つまずきやすい点

- グループの形が細長い・大きさがばらばらなデータでは、うまく分かれないことがある
- 外れ値があると中心が引っ張られる
- 分かれたグループに意味を付けるのは人の仕事で、名前が正しいとは限らない

## 実装例(コード)

```python
points = [(0, 0), (1, 0), (0, 1), (2, 3), (3, 3), (3, 2)]
centers = [(0, 0), (3, 3)]

for _ in range(10):
    groups = [[], []]
    for p in points:
        d = [(p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 for c in centers]
        groups[d.index(min(d))].append(p)
    new = [(sum(x for x, y in g) / len(g), sum(y for x, y in g) / len(g)) for g in groups]
    if new == centers:
        break
    centers = new

print(groups)   # [[(0, 0), (1, 0), (0, 1)], [(2, 3), (3, 3), (3, 2)]]
print(centers)  # [(0.333..., 0.333...), (2.666..., 2.666...)]
```
