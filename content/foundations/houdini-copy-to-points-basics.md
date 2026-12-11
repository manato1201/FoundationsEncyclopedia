---
name: Copy to Pointsの基礎
category: DCC
subcategory: Houdini
masteryBadge: next
summary: あるジオメトリを、別のジオメトリの各ポイント上に複製配置する、プロシージャル配置の基本テクニック。
operationSteps:
  - label: 配置したいジオメトリ(コピー元)を用意する
    note: 例えば1本の木のモデル
  - label: 配置先のポイント群(ターゲット)を用意する
    note: 地面のメッシュ上にScatter SOP等でランダムな点を生成する
  - label: Copy to Points SOPで両者を接続する
    note: コピー元をポイントの1つ1つの位置に複製配置する
  - label: アトリビュートでばらつきを加える
    note: 各ポイントの回転・スケールにランダムな値を持たせ、単調な繰り返しを避ける
visual:
  kind: mesh
  question: 1本の木は、地面の点の数だけどう増える?
  legend:
    - key: ground
      label: 地面
      tone: gray
      mark: 地
    - key: tree
      label: 複製された木
      tone: green
      mark: 木
    - key: varied
      label: ばらつき付き
      tone: amber
      mark: 変
  verts:
    g0:
      - 0
      - 0
      - 0
    g1:
      - 6
      - 0
      - 0
    g2:
      - 6
      - 0
      - 4
    g3:
      - 0
      - 0
      - 4
  faces:
    ground:
      - g0
      - g1
      - g2
      - g3
  view: iso
  steps:
    - short: コピー元
      verdict: ○ 木1本を用意する。原点が幹の根元にあるかで植わる位置が決まる
      add:
        verts:
          t0:
            - 3
            - 0
            - 2
          t1:
            - 2.6
            - 1.6
            - 2
          t2:
            - 3.4
            - 1.6
            - 2
        faces:
          tree0:
            - t0
            - t1
            - t2
      state:
        ground: ground
        tree0: tree
      select:
        faces:
          - tree0
    - short: ターゲット
      verdict: ○ Scatterで地面に点をまく。この点の数が木の本数になる
      add:
        verts:
          p0:
            - 1
            - 0
            - 1
          p1:
            - 2.5
            - 0
            - 3
          p2:
            - 4.5
            - 0
            - 1.2
          p3:
            - 5.2
            - 0
            - 3.2
          p4:
            - 1.4
            - 0
            - 3.4
      select:
        verts:
          - p0
          - p1
          - p2
          - p3
          - p4
    - short: 複製配置
      verdict: ○ Copy to Pointsが各点に木を1本ずつ置く。5点なら5本になる
      add:
        verts:
          a0:
            - 1
            - 0
            - 1
          a1:
            - 0.7
            - 1.4
            - 1
          a2:
            - 1.3
            - 1.4
            - 1
          b0:
            - 2.5
            - 0
            - 3
          b1:
            - 2.2
            - 1.4
            - 3
          b2:
            - 2.8
            - 1.4
            - 3
          c0:
            - 4.5
            - 0
            - 1.2
          c1:
            - 4.2
            - 1.4
            - 1.2
          c2:
            - 4.8
            - 1.4
            - 1.2
          d0:
            - 5.2
            - 0
            - 3.2
          d1:
            - 4.9
            - 1.4
            - 3.2
          d2:
            - 5.5
            - 1.4
            - 3.2
          e0:
            - 1.4
            - 0
            - 3.4
          e1:
            - 1.1
            - 1.4
            - 3.4
          e2:
            - 1.7
            - 1.4
            - 3.4
        faces:
          treeA:
            - a0
            - a1
            - a2
          treeB:
            - b0
            - b1
            - b2
          treeC:
            - c0
            - c1
            - c2
          treeD:
            - d0
            - d1
            - d2
          treeE:
            - e0
            - e1
            - e2
      remove:
        faces:
          - tree0
      state:
        treeA: tree
        treeB: tree
        treeC: tree
        treeD: tree
        treeE: tree
    - short: ばらつき
      verdict: ○ 点ごとの回転・スケール属性で、高さと向きがばらける
      move:
        a1:
          - 0.6
          - 1
          - 1
        a2:
          - 1.2
          - 1
          - 1
        c1:
          - 4
          - 2
          - 1.2
        c2:
          - 5
          - 2
          - 1.2
        e1:
          - 1.2
          - 1.7
          - 3.1
        e2:
          - 1.8
          - 1.7
          - 3.7
      state:
        treeA: varied
        treeC: varied
        treeE: varied
      select:
        faces:
          - treeA
          - treeC
          - treeE
  summary: コピー元1つ×ターゲットの点数だけ複製され、点の属性で1本ごとに姿が変わる。
tips:
  - 配置位置がずれる場合は、まずコピー元の原点が根元にあるかを確かめる
  - 点数が多い間は低解像度のプロキシで配置し、最終出力だけ高解像度に替えるとよい
  - 全て同じ見た目になる場合は、点に回転やスケールの属性が付いているか確かめる
---

## 概要

Copy to Pointsは、あるジオメトリ(コピー元)を、別のジオメトリが持つ各ポイントの位置に複製配置するノード。木を地面にランダムに植える、瓦礫を破壊エフェクトの各破片位置に配置するなど、大量の要素をプロシージャルに配置する際の基本テクニック。

## 操作手順(OperationSteps)

frontmatterの`operationSteps`に記載した4手順が、詳細ページのCSSステップアニメーションと連動して表示されます。

## つまずきやすい点

- コピー元とターゲットのポイントの[アトリビュート](/foundations/houdini-attributes-basics)を組み合わせることで、配置される複製ごとに異なる見た目(色、スケール、回転)を持たせられる。この仕組みを理解していないと、「なぜ配置されたオブジェクトが全て同じ見た目になるのか」で悩むことになる
- ポイント数が非常に多い(数十万〜数百万)場合、複製されるジオメトリの複雑さによってはビューポートの表示や後続の処理が著しく重くなる。低解像度のプロキシメッシュで作業し、最終出力時だけ高解像度に切り替えるといった対策が有効
- コピー元のジオメトリの原点(ピボット)の位置によって、配置される向きや基準点が変わる。意図した位置に正しく配置されない場合、まずコピー元の原点設定を疑うとよい

## 実装例(コード)

このエントリはノードベースの操作が主題のため、コード例の代わりに`operationSteps`のCSSステップアニメーションで手順を可視化しています。
