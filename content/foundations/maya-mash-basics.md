---
name: MASHの基礎(Maya)
category: DCC
subcategory: Maya
summary: 大量の複製をノードで配置・変形・アニメーションさせるモーショングラフィックス向けの仕組み。
operationSteps:
  - label: 元のオブジェクトを用意する
    note: 複製の元になるメッシュを1つ用意する
  - label: MASHネットワークを作る
    note: 元オブジェクトからネットワークを作成し、複製の土台を作る
  - label: 配置を決める
    note: 格子状・直線・球面など、複製を並べる形と数を決める
  - label: ノードで変化を足す
    note: ランダムな回転や色の変化、時間で進む動きなどをノードで重ねる
  - label: 結果を確認して書き出す
    note: 再生して動きを確認し、必要なら通常のメッシュへ変換する
visual:
  kind: nodes
  question: 1つの形は、どうやって大量の動きになる?
  nodes:
    - { id: src, label: 元メッシュ, col: 0, row: 1, tag: SOURCE, tone: amber, outputs: [形] }
    - { id: dist, label: Distribute, col: 1, row: 0, tag: 配置, tone: cyan, inputs: [形], outputs: [点] }
    - { id: rand, label: Random, col: 1, row: 1, tag: 変化, tone: violet, inputs: [点], outputs: [点] }
    - { id: color, label: Color, col: 1, row: 2, tag: 色付け, tone: pink, inputs: [点], outputs: [点] }
    - { id: repro, label: 複製メッシュ, col: 2, row: 1, tag: OUTPUT, tone: green, inputs: [点] }
  edges:
    - { id: e1, from: src.形, to: dist.形 }
    - { id: e2, from: dist.点, to: rand.点 }
    - { id: e3, from: rand.点, to: color.点 }
    - { id: e4, from: color.点, to: repro.点 }
  steps:
    - short: 元を用意
      show: [src]
      focus: [src]
      verdict: 複製の元になるメッシュを1つ用意する
    - short: ネットワーク作成
      show: [dist, repro]
      connect: [e1]
      flow: [e1]
      focus: [dist, repro]
      verdict: MASHネットワークを作ると、配置と複製の土台ができる
    - short: 配置を決める
      values: { dist.点: 格子状 }
      flow: [e1]
      focus: [dist]
      verdict: 格子状・直線・球面など、並べる形と数をDistributeで決める
    - short: 変化を足す
      show: [rand, color]
      connect: [e2, e3, e4]
      flow: [e2, e3, e4]
      values: { rand.点: ばらつき, color.点: 色変化 }
      focus: [rand, color]
      verdict: Randomで回転や大きさをばらつかせ、Colorで色の変化を重ねる
    - short: 確認と書き出し
      flow: [e1, e2, e3, e4]
      values: { repro.点: 大量複製 }
      focus: [repro]
      verdict: ○ ノードの順序が結果に効く。再生で動きを確認して書き出す
  summary: 配置・変化・色をノードで重ねると、1つの形が大量の動きになる。
tips:
  - ノードの順序を入れ替えると結果が変わることがあるので、意図して並べる
  - 複製数が多いほど重くなるため、確認中は数を絞って作業する
  - ランダムの種を変えると配置も変わる。決まった見た目では種を記録しておく
---

## 概要

**MASH**は、Mayaのモーショングラフィックス向けツール群。1つのオブジェクトを大量に複製し、その配置・回転・大きさ・色・動きを**ノード**の連なりで制御する。タイトル映像で文字の破片が舞う、製品紹介で部品が整列する、といった表現に向く。

考え方は「点の集まりを操作し、最後に各点へメッシュを複製する」こと。配置を決めるノード、ランダムな変化を足すノード、色を付けるノードなどを順に重ね、その順序が結果を決める。

## 具体例

立方体を格子状に並べ、Randomノードで回転と大きさをばらつかせ、時間の経過で波のように上下させる。個別の立方体へキーフレームを打つのではなく、「配置の規則」と「変化の規則」を編集するため、数を増減しても動きの設計が崩れない。

物理演算と組み合わせて、複製同士をぶつけ合う表現もできる。ただし複製数が増えるほど計算は重くなるため、確認中は数を絞り、仕上げで増やす運用が実務的。

## よくある誤解・つまずきやすい点

- MASHの複製は通常のメッシュの寄せ集めではなく、規則で生成される結果。個別に編集したい場合は、通常のメッシュへ変換してから扱う
- ノードの順序は結果に直結することがある。例えば位置を散らしてから位置に応じて色を決める場合と、その逆では見え方が変わる
- ランダムの種(シード)が変わると結果も変わる。決まった見た目を保ちたい場合は種を固定する
- 複製は多くの場合インスタンスとして扱われるため、元の形を変えると全ての複製へ反映される

## 実装例(コード)

規則で配置を決める考え方は、格子状の座標を生成する計算として表せる。

```python
points = [(x, y, 0) for x in range(3) for y in range(3)]
print(len(points))  # 9
print(points[:3])   # [(0, 0, 0), (0, 1, 0), (0, 2, 0)]
```

## まとめ

MASHは「複製の規則をノードで設計する」仕組み。配置・変化・色の順序を意識し、種と複製数を管理すると、大量の要素を少ない手数で動かせる。
