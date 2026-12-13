---
name: "Subdivide SOPの基礎(Houdini)"
category: DCC
subcategory: "Houdini"
summary: "四角い面を4つに割りながら滑らかにする。粗い形から有機的な曲面を作る。"
operationSteps:
  - label: "粗い四角メッシュを用意する"
    note: "四角形中心の粗いメッシュを用意する"
  - label: "Subdivideノードをつなぐ"
    note: "元のジオメトリをSubdivideの入力へつなぐ"
  - label: "分割の深さを決める"
    note: "深さを1上げると面数は4倍になる"
  - label: "角の丸まりを確認する"
    note: "角が丸まりすぎていないか、形の輪郭を見る"
  - label: "深さを用途に合わせる"
    note: "作業中は浅く、最終形では必要な深さにする"
visual:
  kind: mesh
  question: "立方体を1回細分化すると、面はいくつになる?"
  view: iso
  verts:
    a: [0, 0, 0]
    b: [1, 0, 0]
    c: [1, 0, 1]
    d: [0, 0, 1]
    e: [0, 1, 0]
    f: [1, 1, 0]
    g: [1, 1, 1]
    h: [0, 1, 1]
  faces:
    bottom: [a, b, c, d]
    top: [e, f, g, h]
    front: [d, c, g, h]
    back: [a, b, f, e]
    left: [a, d, h, e]
    right: [b, c, g, f]
  steps:
    - short: "粗い形"
      callout: { value: "6 面" }
      verdict: "立方体は6面。粗い四角メッシュから始める"
    - short: "つなぐ"
      callout: { value: "6 面" }
      verdict: "Subdivideをつなぐ。深さ0では元の6面のまま"
    - short: "深さ1"
      add:
        verts:
          c_bottom: [0.5, 0.0, 0.5]
          mab: [0.5, 0.0, 0.0]
          mad: [0.0, 0.0, 0.5]
          mbc: [1.0, 0.0, 0.5]
          mcd: [0.5, 0.0, 1.0]
          c_top: [0.5, 1.0, 0.5]
          mef: [0.5, 1.0, 0.0]
          meh: [0.0, 1.0, 0.5]
          mfg: [1.0, 1.0, 0.5]
          mgh: [0.5, 1.0, 1.0]
          c_front: [0.5, 0.5, 1.0]
          mdh: [0.0, 0.5, 1.0]
          mcg: [1.0, 0.5, 1.0]
          c_back: [0.5, 0.5, 0.0]
          mae: [0.0, 0.5, 0.0]
          mbf: [1.0, 0.5, 0.0]
          c_left: [0.0, 0.5, 0.5]
          c_right: [1.0, 0.5, 0.5]
        faces:
          bottom0: [a, mab, c_bottom, mad]
          bottom1: [b, mbc, c_bottom, mab]
          bottom2: [c, mcd, c_bottom, mbc]
          bottom3: [d, mad, c_bottom, mcd]
          top0: [e, mef, c_top, meh]
          top1: [f, mfg, c_top, mef]
          top2: [g, mgh, c_top, mfg]
          top3: [h, meh, c_top, mgh]
          front0: [d, mcd, c_front, mdh]
          front1: [c, mcg, c_front, mcd]
          front2: [g, mgh, c_front, mcg]
          front3: [h, mdh, c_front, mgh]
          back0: [a, mab, c_back, mae]
          back1: [b, mbf, c_back, mab]
          back2: [f, mef, c_back, mbf]
          back3: [e, mae, c_back, mef]
          left0: [a, mad, c_left, mae]
          left1: [d, mdh, c_left, mad]
          left2: [h, meh, c_left, mdh]
          left3: [e, mae, c_left, meh]
          right0: [b, mbc, c_right, mbf]
          right1: [c, mcg, c_right, mbc]
          right2: [g, mfg, c_right, mcg]
          right3: [f, mbf, c_right, mfg]
      remove: { faces: [bottom, top, front, back, left, right] }
      callout: { value: "24 面" }
      verdict: "各面が4つに割れて6面から24面へ。実際は頂点も滑らかに移動する"
    - short: "角を見る"
      callout: { value: "24 面" }
      verdict: "図は面の割れ方だけを示す。実物では角が丸まり、立方体は球に近づく"
    - short: "深さを合わせる"
      callout: { value: "24 面" }
      verdict: "○ 深さをもう1上げると24面の4倍で96面。増え方を見て深さを決める"
  summary: "細分化は面を4倍にしながら滑らかにする。深さは1つ上げるごとに面数が4倍になる。"
tips:
  - "深さを1上げるごとに面数は4倍になるので、作業中は浅く保つと軽い"
  - "角を残したい場所は、近くに辺を足してから細分化すると丸まりが抑えられる"
  - "三角形が多いメッシュでは割れ方が乱れるので、四角形中心に整えておく"
---

## 概要

**Subdivide SOP**は、メッシュを細分化して滑らかな曲面にするノード。少ない面で作った粗い形が、丸みのある形に変わる。

## 仕組み

| 項目 | 意味 |
| --- | --- |
| 深さ | 細分化の回数。1回で各面が4つに割れる |
| 面数 | 深さを1上げるごとに4倍 |
| 頂点の移動 | 割るだけでなく、滑らかになる位置へ頂点が移る |

立方体なら6面 → 24面 → 96面と増え、形は球に近づいていく。図は面の割れ方を示したもので、実際の頂点は滑らかな位置へ移動する。

## つまずきやすい点

- 深さを上げすぎると面数が急増し、処理が重くなる
- 角は丸まるのが基本。鋭く残したい角は、辺を追加して近づけるなどの工夫が要る
- 三角形や五角形が混ざると、その周りの滑らかさが乱れることがある

## 操作例

1. Boxなど粗い四角メッシュを用意する
2. Subdivide SOPをつなぎ、深さを1にする
3. 角が丸まり、面数が4倍になったことを確認する
4. 深さを2にするとさらに滑らかになるが、面数は16倍になる
