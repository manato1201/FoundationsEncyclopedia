---
name: UV展開の基礎(Blender)
category: DCC
subcategory: Blender
masteryBadge: done
summary: MayaでのUV展開と同じ目的を、Blender独自の操作手順で行う。
operationSteps:
  - label: シームをマークする
    menuPath: Edge > Mark Seam
    note: メッシュを切り開く境界線を指定する
  - label: 全選択してUnwrapする
    menuPath: UV > Unwrap
    note: シームに沿って自動的に2D平面へ展開される
  - label: UV Editorでレイアウトを確認する
    note: UVシェルが重なっていないか、歪みが大きすぎないかを確認する
  - label: Pack Islandsで効率よく配置し直す
    menuPath: UV > Pack Islands
    note: 複数のUVシェルをUVスペース内に無駄なく詰め直す
visual:
  kind: mesh
  question: 立体を切り開くと、平面のどこに並ぶ?
  view: iso
  verts:
    a:
    - 0
    - 0
    - 0
    b:
    - 1
    - 0
    - 0
    c:
    - 1
    - 0
    - 1
    d:
    - 0
    - 0
    - 1
    a2:
    - 0
    - 0
    - 0
    e:
    - 0
    - 1
    - 0
    f:
    - 1
    - 1
    - 0
    g:
    - 1
    - 1
    - 1
    h:
    - 0
    - 1
    - 1
    e2:
    - 0
    - 1
    - 0
    e3:
    - 0
    - 1
    - 0
    f3:
    - 1
    - 1
    - 0
    g3:
    - 1
    - 1
    - 1
    h3:
    - 0
    - 1
    - 1
  faces:
    s1:
    - a
    - b
    - f
    - e
    s2:
    - b
    - c
    - g
    - f
    s3:
    - c
    - d
    - h
    - g
    s4:
    - d
    - a2
    - e2
    - h
    cap:
    - e3
    - f3
    - g3
    - h3
  steps:
  - short: シーム
    seams:
    - - a
      - e
    - - e
      - f
    - - f
      - g
    - - g
      - h
    - - h
      - e2
    verdict: 切り開く境界(シーム)を決める。展開図ではここで切れる
  - short: Unwrap
    view: uv
    add:
      uv:
        a: &id001
        - 0.03
        - 0.58
        b: &id002
        - 0.27
        - 0.58
        c: &id003
        - 0.51
        - 0.58
        d: &id004
        - 0.75
        - 0.58
        a2: &id005
        - 0.97
        - 0.58
        e: &id006
        - 0.03
        - 0.96
        f: &id007
        - 0.27
        - 0.96
        g: &id008
        - 0.51
        - 0.96
        h: &id009
        - 0.75
        - 0.96
        e2: &id010
        - 0.97
        - 0.96
        e3:
        - 0.03
        - 0.05
        f3:
        - 0.41
        - 0.05
        g3:
        - 0.41
        - 0.43
        h3:
        - 0.03
        - 0.43
    select:
      faces:
      - s1
      - s2
      - s3
      - s4
      - cap
    verdict: U → Unwrap で、シームに沿って平面に展開される(開いた箱なので、側面の帯とふたの2つの島)
  - short: 確認
    select: {}
    verdict: ○ 島どうしが重なっていない。四角が同じ大きさ = 歪みが小さい
  - short: Pack Islands
    add:
      uv:
        a: *id001
        b: *id002
        c: *id003
        d: *id004
        a2: *id005
        e: *id006
        f: *id007
        g: *id008
        h: *id009
        e2: *id010
        e3:
        - 0.55
        - 0.05
        f3:
        - 0.93
        - 0.05
        g3:
        - 0.93
        - 0.43
        h3:
        - 0.55
        - 0.43
    verdict: Pack Islands で島を詰め直し、UV の空間を無駄なく使う
  summary: シームで切り、Unwrap で平面にし、重なりと歪みを確かめてから、島を詰める。
tips:
  - シームを入れずにUnwrapすると歪みが大きくなるので、目立たない場所に切り目を決めてから展開する。
  - Pack Islandsは手動レイアウトを上書きするので、詰め直す前に配置を控えておく。
  - 歪みはチェッカーパターンを仮貼りして、格子の伸び縮みで確かめると分かりやすい。
---

## 概要

UV展開の目的自体は[MayaでのUV展開の基礎](/foundations/maya-uv-unwrapping)と共通しており、3Dメッシュの表面を2Dのテクスチャ座標に対応付ける作業。Blenderではシームのマーク→Unwrap→レイアウト調整という一連の流れが、専用のUV Editorワークスペースで完結するよう設計されている。

## 操作手順(OperationSteps)

frontmatterの`operationSteps`に記載した4手順が、詳細ページのCSSステップアニメーションと連動して表示されます。

## つまずきやすい点

- Unwrap前にシームを1つも指定しないと、Blenderは自動的な推測でメッシュ全体を1つの塊として無理やり展開しようとし、大きな歪みが発生することが多い。意図した箇所にシームを指定することが品質の鍵になる
- Pack Islandsを実行すると、既存のUVレイアウトの配置がリセットされ、自動的な最適配置に置き換わる。手動で細かく調整したレイアウトがある場合、意図せず上書きされてしまうことがある
- UV Editor上での歪みの確認には、チェッカーパターンのテクスチャを仮に貼り付けて視覚的に確認する方法がよく使われる。数値だけでは歪みの程度を直感的に把握しにくい

## 実装例(コード)

このエントリはBlenderの実際の操作手順が主題のため、コード例の代わりに`operationSteps`のCSSステップアニメーションで手順を可視化しています。
