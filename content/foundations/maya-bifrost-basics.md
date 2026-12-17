---
name: Bifrostの基礎(Maya)
category: DCC
subcategory: Maya
summary: ノードグラフで煙・液体・粒子などのシミュレーションを組み立てるMayaの仕組み。
operationSteps:
  - label: Bifrostグラフを作る
    note: Bifrost Graph Editorで、シミュレーション用のグラフを用意する
  - label: 入力ジオメトリをつなぐ
    note: 発生源や障害物になるメッシュを、グラフの入力へつなぐ
  - label: シミュレーションを組み立てる
    note: 煙・液体・粒子などのコンパウンドを配置し、パラメータを調整する
  - label: 出力をシーンへ出す
    note: 結果のメッシュやボリュームを、グラフの出力からシーンへ渡す
  - label: キャッシュして確認する
    note: 計算結果をキャッシュへ保存し、再生とレンダリングで確かめる
visual:
  kind: graph
  directed: true
  question: メッシュは、どうやって煙や液体になる?
  legend:
    - { key: prep, label: 受け口, tone: blue, mark: 受 }
    - { key: input, label: 入力, tone: amber, mark: 入 }
    - { key: sim, label: 計算, tone: cyan, mark: 計 }
    - { key: done, label: 出力OK, tone: green, mark: ✓ }
  nodes:
    - { id: emitter, label: 発生源, x: 16, y: 20, hidden: true }
    - { id: forces, label: 風・重力, x: 16, y: 80, hidden: true }
    - { id: sim, label: シミュレーション, x: 52, y: 50 }
    - { id: out, label: 表面化・出力, x: 88, y: 50, hidden: true }
  edges:
    - { id: e1, from: emitter, to: sim }
    - { id: e2, from: forces, to: sim }
    - { id: e3, from: sim, to: out }
  steps:
    - short: グラフ作成
      nodes: { sim: prep, out: prep }
      notes: { sim: 空のグラフ, out: 受け口 }
      focus: [sim, out]
      verdict: Bifrost Graph Editorでグラフを作り、計算と出力の受け口を用意する
    - short: 入力をつなぐ
      nodes: { emitter: input }
      edges: { e1: input }
      notes: { emitter: メッシュの形 }
      focus: [emitter]
      verdict: 発生源や障害物のメッシュを入力へつなぐ
    - short: シミュレーション
      nodes: { forces: input, sim: sim }
      edges: { e2: input }
      notes: { forces: 力, sim: 粒子・場 }
      focus: [sim]
      verdict: 煙・液体・粒子などのコンパウンドを置く。風や重力は計算の各ステップで入力として効く
    - short: 出力へ変換
      nodes: { out: done }
      edges: { e3: done }
      notes: { out: メッシュ・密度 }
      focus: [out]
      verdict: 粒子や場を、レンダリングできるメッシュや密度へ変換してシーンへ出す
    - short: キャッシュ
      notes: { out: 保存済み }
      focus: [out]
      callout: { value: キャッシュ, label: 再計算なしで確認 }
      verdict: ○ 結果をキャッシュへ保存すると、再生のたびに再計算せずに確認できる
  summary: 入力・シミュレーション・変換・出力の流れをグラフで組み立てる。
tips:
  - 解像度を上げるほど計算と容量が跳ね上がるので、粗い設定で形を決める
  - キャッシュを取らないと、再生位置を戻すなどのたびに再計算が走りやすく、確認が遅れやすい
  - 発生源と障害物のスケールが合っていないと、動きの速さが想定とずれる
---

## 概要

**Bifrost**は、Mayaでシミュレーションを**ノードグラフ**として組み立てる仕組み。Bifrost Graph Editorの中で、入力ジオメトリ、シミュレーション、外力、変換、出力をつないでいく。煙や炎のような気体、液体、粒子や糸状の要素などを扱える。

部品は**コンパウンド**と呼ばれるまとまりで提供され、既製のコンパウンドを組み合わせる使い方から、中を開いて自作する使い方まで幅がある。nClothやnParticlesのような単機能の仕組みと違い、グラフの中で処理の流れそのものを設計できる点が特徴。

## 具体例

煙の表現では、発生源から密度や速度などの場を生成し、浮力や風の影響を加え、密度をボリュームとしてレンダリングする。液体では、粒子を表面化してメッシュへ変換し、水面として描く。どちらも「入力→シミュレーション→変換→出力」という骨格は共通している。

重い計算結果は**キャッシュ**へ保存するのが一般的で、キャッシュがあれば再生やレンダリングで再計算を避けられ、複数人で結果を共有もできる。

## よくある誤解・つまずきやすい点

- 解像度を上げれば単純に良くなるわけではなく、計算時間とキャッシュ容量が急増する。粗い設定で動きの形を決めてから上げる
- シミュレーションは前のフレームの結果を引き継ぐため、途中フレームから再生すると形が定まらない。開始フレームから計算するか、キャッシュを使う
- シーンのスケールとシミュレーションの設定が合っていないと、煙の速さや液体の粘りが想定とずれる
- グラフの出力につないでいない処理は、シーンへ反映されない。結果が見えないときは出力までの接続を疑う

## 実装例(コード)

フレームを進めながら状態を引き継ぐ、シミュレーションの骨格は次の形で表せる。

```python
height = 0.0
velocity = 1.0
for frame in range(5):
    velocity *= 0.9        # 抵抗で少しずつ減速
    height += velocity
    print(frame, round(height, 2))
```

## まとめ

Bifrostは「シミュレーションの流れをグラフで設計する」仕組み。入力・シミュレーション・変換・出力の骨格と、重い計算ではキャッシュへ保存する運用を押さえると、煙や液体の表現へ進める。
