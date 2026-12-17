---
name: Attribute Transferの基礎(Houdini)
category: DCC
subcategory: Houdini
summary: Attribute Transferは、距離の近さに基づいて別ジオメトリから属性値を写す仕組み。UVやトポロジーの対応は不要。
operationSteps:
  - label: 属性を持つ転送元を用意する
    note: 色(Cd)などの属性を持った点やメッシュを転送元にする
  - label: 転送先と転送元を接続する
    note: Attribute Transfer SOPに、写される側と写す側の両方をつなぐ
  - label: 転送する属性を指定する
    note: Cdなど、写したい属性名を指定する。クラス(点・面など)も合わせる
  - label: 距離のしきい値を調整する
    note: どこまで離れた点から写すかを決める。ブレンド幅で近さによる弱まり方も変わる
  - label: 結果の属性を確認する
    note: Geometry Spreadsheetや色表示で、写り具合と斑の有無を確かめる
visual:
  kind: nodes
  question: 近い点の色は、転送先へどう写る?
  legend:
    - key: live
      label: 転送が効いている
      tone: green
      mark: ✓
  nodes:
    - id: tgt
      label: 転送先メッシュ
      col: 0
      row: 0
      tag: TARGET
      tone: cyan
      outputs: [Geo]
    - id: src
      label: 転送元(赤い点)
      col: 0
      row: 1
      tag: SOURCE
      tone: amber
      outputs: [Geo]
    - id: xfer
      label: Attr Transfer
      col: 1
      tag: PROCESS
      tone: violet
      inputs: [転送先, 転送元]
      outputs: [Geo]
    - id: out
      label: 結果
      col: 2
      tag: OUTPUT
      tone: pink
      inputs: [Geo]
  edges:
    - id: e1
      from: tgt.Geo
      to: xfer.転送先
    - id: e2
      from: src.Geo
      to: xfer.転送元
    - id: e3
      from: xfer.Geo
      to: out.Geo
  steps:
    - short: 転送元を用意
      show: [src]
      values: { src.Geo: "Cd=赤" }
      verdict: 赤い色(Cd)を持った点を転送元として用意する
    - short: 両方を接続
      show: [tgt, xfer, out]
      connect: [e1, e2, e3]
      flow: [e1, e2]
      verdict: 上の転送先・下の転送元をAttribute Transferの同じ並びの入力へつなぐ
    - short: 属性を指定
      flow: [e2, e3]
      values: { out.Geo: "Cd=薄赤" }
      verdict: 転送する属性にCdを指定する。ブレンド幅を設定した例では、近い頂点から薄く色が写り始める
    - short: しきい値を調整
      flow: [e2, e3]
      values: { out.Geo: "Cd=赤" }
      focus: [xfer]
      verdict: 距離のしきい値を広げると写る範囲が広がり、離れた転送元の色も届くようになる
    - short: 結果を確認
      state: { out: live }
      focus: [out]
      verdict: ○ UVの対応がなくても、距離の近さだけで属性が写る。斑は転送元の密度で変わる
  summary: Attribute Transferは距離ベースの属性コピー。しきい値と転送元の密度が写り方を決める。
tips:
  - 写らないときは、属性名の綴りと点・面などのクラスが合っているかを先に確かめる
  - 斑が出る場合は転送元の点密度を上げるか、ブレンド幅を広げて滑らかにする
  - 入力の順序を逆にすると写る向きも逆になるので、接続先の役割を確認する
---

## 概要

**Attribute Transfer SOP**は、あるジオメトリの属性値を、**距離の近さ**に基づいて別のジオメトリへ写す仕組み。色(Cd)、マスク用の値、速度など、[アトリビュート](/foundations/houdini-attributes-basics)であれば転送できる。

UVの対応やトポロジーの一致は不要で、「転送先の各点から見て、近くにある転送元の値」を拾う。そのため、形の違うモデル同士や、点群からメッシュへの色写しにも使える。

## 仕組み

| 要素 | 意味 |
| --- | --- |
| 転送元 | 属性値を持っている側。点の密度が写りの滑らかさを決める |
| 転送先 | 属性を受け取る側。結果はこちらのジオメトリに付く |
| 転送する属性 | Cdなど、写したい属性名の指定 |
| 距離のしきい値 | どこまで離れた転送元を参照するかの範囲 |

## 具体例

岩のモデルに苔の色を付けたい場合、苔を生やしたい場所に色付きの点を撒き、Attribute Transferで岩の頂点へCdを写す。ブレンド幅を設定すれば、点に近い頂点ほど濃く、遠い頂点は薄くなり、境界が自然にぼける。上の図のように、しきい値を広げると届く範囲と濃さが変わる。

## つまずきやすい点(よくある誤解)

- UVや頂点番号の対応で写すのではなく、純粋に距離で決まる。意図しない近くの値も拾う
- 転送元の点がまばらだと、写りが斑になる。密度としきい値の両方で調整する
- 点属性・面属性などクラスが違うと写らない。属性の持ち主を先に確認する
- 入力の順序を逆にすると、転送の向きそのものが逆になる

## 実装例(コード)

```vex
// Attribute Wrangle(2番目の入力が転送元): 最も近い点の色を写す
int pt = nearpoint(1, @P);
@Cd = point(1, "Cd", pt);
```

これはAttribute Transferの考え方をVEXで書いた最小形で、実際には距離による重み付けやしきい値を加えて使う。

## まとめ

Attribute Transferは「近さで属性を写す」道具。転送元の密度、しきい値、属性のクラスを押さえれば、色もマスクも形をまたいで受け渡せる。
