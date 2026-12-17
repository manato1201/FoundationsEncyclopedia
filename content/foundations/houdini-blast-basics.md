---
name: Blastの基礎(Houdini)
category: DCC
subcategory: Houdini
summary: "グループで指定した点や面だけを削除するノード。反転すれば、指定したものだけを残すこともできる。"
operationSteps:
  - label: "元の形を確認する"
    note: "左右2面など、削除対象を含むジオメトリを用意する"
  - label: "グループで削除対象を指定する"
    note: "消したい面や点を名前付きグループにし、Blastでその名前を指定する"
  - label: "削除結果を確認する"
    note: "指定した要素だけが消え、残りが保たれているかを見る"
  - label: "反転して残す側を選ぶ"
    note: "Delete Non Selectedで、指定したものだけを残す使い方もできる"
  - label: "残った要素を点検する"
    note: "使われなくなった点などが残っていないか、後段で確認する"
visual:
  kind: mesh
  question: "Blastは、どの面を消して、どの面を残す?"
  view: top
  legend:
    - { key: keep, label: "残る面", tone: green, mark: "残" }
    - { key: target, label: "削除対象のグループ", tone: amber, mark: "消" }
  verts:
    a: [0, 0, 0]
    b: [1, 0, 0]
    c: [2, 0, 0]
    d: [0, 0, 1]
    e: [1, 0, 1]
    f: [2, 0, 1]
  faces:
    left: [a, b, e, d]
    right: [b, c, f, e]
  steps:
    - short: "元の形"
      state: { left: keep, right: keep }
      callout: { value: "2 面" }
      verdict: "左右に並んだ2つの四角い面から始める"
    - short: "グループ指定"
      state: { right: target }
      select: { faces: [right] }
      verdict: "右の面をグループ right として指定する"
    - short: "Blast"
      remove: { faces: [right] }
      select: {}
      callout: { value: "1 面" }
      verdict: "Blastでグループ right の面だけが消え、左の面が残る"
    - short: "反転"
      add:
        faces: { right2: [b, c, f, e] }
      remove: { faces: [left] }
      state: { right2: keep }
      select: { faces: [right2] }
      callout: { value: "1 面" }
      verdict: "元から反転(Delete Non Selected)で実行し直すと、右の面だけが残る"
    - short: "点検"
      select: {}
      verdict: "○ 消す側・残す側をグループで決める。残った点などは後段で点検する"
  summary: "Blastはグループ単位の削除。反転すれば「指定したものだけ残す」抽出にもなる。"
tips:
  - "消えすぎたら、グループ名の綴りと反転の有無を先に確かめる"
  - "残したいものが少ないときは、反転して指定側だけ残すと指定が短い"
  - "面を消した後に残る点は、Cleanなどで整理するか後段で確認する"
---

## 概要

Blastは、グループで指定した点や面を削除するSOPノード。削除対象をグループ名で指すため、「右半分の面を消す」「特定の部品だけ残す」といった操作を、ネットワークの中で再現性のある形で書ける。

## 仕組み

- 削除対象は、事前に作ったグループ([グループの基礎](/foundations/houdini-groups-basics))の名前で指定する
- グループが面のグループなら面が、点のグループなら点が削除対象になる。点を消せば、その点を使う面も保てなくなる
- Delete Non Selected(反転)を有効にすると、指定したグループ以外が消え、指定したものだけが残る。削除ではなく抽出として使える
- 削除はその場の操作ではなくノードとして残るため、元のジオメトリやグループの条件を変えれば結果も追随する

## 具体例

左右2つの面があるジオメトリで、右の面をグループ `right` とする。Blastに `right` を指定すれば右の面だけが消えて左が残る。逆に反転を有効にして同じ指定をすると、左が消えて右だけが残る。同じグループ指定で、消す側と残す側を切り替えられるのが要点。

## よくある誤解

- 「Blastは選択してDeleteキーと同じ」わけではない。グループという条件で指定するため、入力が変わっても同じ規則で削除できる
- 反転の有無を取り違えると、残したい側が消える。結果の面数や見た目で必ず確認する
- 面を消しても、使われなくなった点が残る場合がある。気になるときは後段で点の整理を検討する

## 実装例(コード)

設定例(Blastノード):

```text
Group:               right   … 削除対象のグループ名
Delete Non Selected: off     … offなら指定側を消す、onなら指定側だけ残す
```

## まとめ

Blastは「グループで指定して消す」ノード。反転による抽出と合わせて、ジオメトリの切り分けの基本道具になる。
