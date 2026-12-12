---
name: フラスタムカリングの基礎
category: Framework
subcategory: ゲームエンジン基盤
masteryBadge: next
summary: カメラの視野の外にあるオブジェクトを、描画計算そのものから除外する最適化テクニック。
operationSteps:
  - label: "カメラの視錐台を求める"
    note: "カメラが見ている範囲を、立体(視錐台)として表す"
  - label: "各オブジェクトの範囲を調べる"
    note: "オブジェクトを囲む、簡単な形(バウンディングボリューム)を使う"
  - label: "視錐台との交差を判定する"
    note: "視錐台の外にあるかを判定する"
  - label: "外にあるものを描画から除く"
    note: "見えないオブジェクトは、描画の処理に回さない"
  - label: "描画の負荷が減る"
    note: "見えるものだけを描くので、負荷が下がる"
visual:
  kind: grid
  question: カメラの後ろや横にある物まで、描画の計算に回す必要はある?
  legend:
    - key: view
      label: 視錐台の内側
      tone: cyan
      mark: 視
    - key: draw
      label: 描画する
      tone: green
      mark: ○
    - key: skip
      label: 描画から除く
      tone: gray
      mark: ×
    - key: cam
      label: カメラ
      tone: violet
      mark: C
  rows:
    - ''
    - ''
    - ''
    - ''
    - ''
    - ''
    - ''
  cols:
    - ''
    - ''
    - ''
    - ''
    - ''
    - ''
    - ''
    - ''
    - ''
  rowLabel: 上から見た図
  colLabel: カメラは左、右が前方
  steps:
    - short: 視錐台
      cells:
        3,4: view
        4,3: view
        3,1: view
        3,7: view
        5,4: view
        4,6: view
        5,7: view
        2,2: view
        1,6: view
        0,8: view
        2,5: view
        2,8: view
        6,8: view
        4,2: view
        4,5: view
        3,3: view
        5,6: view
        4,8: view
        3,6: view
        0,7: view
        2,4: view
        2,7: view
        1,5: view
        1,8: view
        6,7: view
        3,2: view
        4,7: view
        3,5: view
        4,4: view
        3,8: view
        5,5: view
        5,8: view
        1,4: view
        0,6: view
        2,3: view
        1,7: view
        2,6: view
        6,6: view
      values:
        3,0: C
      verdict: カメラの向き・視野角・描画距離で決まる、見える範囲の立体を上から見た図
    - short: 範囲を調べる
      cells:
        3,4: view
        4,3: view
        3,1: draw
        3,7: view
        5,4: view
        4,6: view
        5,7: view
        2,2: view
        1,6: view
        0,8: draw
        2,5: view
        2,8: view
        6,8: view
        4,2: view
        4,5: view
        3,3: view
        5,6: view
        4,8: view
        3,6: draw
        0,7: view
        2,4: view
        2,7: view
        1,5: view
        1,8: view
        6,7: view
        3,2: view
        4,7: view
        3,5: view
        4,4: view
        3,8: view
        5,5: draw
        5,8: view
        1,4: draw
        0,6: view
        2,3: view
        1,7: view
        2,6: view
        6,6: view
        6,2: draw
      values:
        3,0: C
        1,4: 木
        3,6: 敵
        5,5: 岩
        0,8: 塔
        6,2: 家
        3,1: 味方
      verdict: 各オブジェクトを囲む簡単な形で、範囲を大づかみに調べる
    - short: 交差判定
      cells:
        3,4: view
        4,3: view
        3,1: draw
        3,7: view
        5,4: view
        4,6: view
        5,7: view
        2,2: view
        1,6: view
        0,8: draw
        2,5: view
        2,8: view
        6,8: view
        4,2: view
        4,5: view
        3,3: view
        5,6: view
        4,8: view
        3,6: draw
        0,7: view
        2,4: view
        2,7: view
        1,5: view
        1,8: view
        6,7: view
        3,2: view
        4,7: view
        3,5: view
        4,4: view
        3,8: view
        5,5: draw
        5,8: view
        1,4: draw
        0,6: view
        2,3: view
        1,7: view
        2,6: view
        6,6: view
        6,2: skip
      values:
        3,0: C
        1,4: 木
        3,6: 敵
        5,5: 岩
        0,8: 塔
        6,2: 家
        3,1: 味方
      focus:
        - 0,8
        - 6,2
      verdict: 家は視錐台の外、塔は内側の端。内側の木・敵・岩・塔・味方の5個が残る
    - short: 外を除く
      cells:
        3,4: view
        4,3: view
        3,1: draw
        3,7: view
        5,4: view
        4,6: view
        5,7: view
        2,2: view
        1,6: view
        0,8: draw
        2,5: view
        2,8: view
        6,8: view
        4,2: view
        4,5: view
        3,3: view
        5,6: view
        4,8: view
        3,6: draw
        0,7: view
        2,4: view
        2,7: view
        1,5: view
        1,8: view
        6,7: view
        3,2: view
        4,7: view
        3,5: view
        4,4: view
        3,8: view
        5,5: draw
        5,8: view
        1,4: draw
        0,6: view
        2,3: view
        1,7: view
        2,6: view
        6,6: view
      values:
        3,0: C
        1,4: 木
        3,6: 敵
        5,5: 岩
        0,8: 塔
        3,1: 味方
      verdict: ○ 見えない物は描画処理に回さない。6個中5個だけを描く
    - short: 負荷が減る
      callout:
        value: 5 / 6個
        label: 描画する物
      verdict: ○ 物が多いシーンほど、除いた分だけ描画の負荷が下がる
  summary: 視錐台の外は描画しない。ただし壁の裏に隠れた物までは除けないので、それはオクルージョンカリングの担当。
tips:
  - 物が一瞬消える場合は、囲む形が実物より小さくないか、範囲を画面に描いて確かめるとよい
  - 壁の裏の物まで除きたい場合はフラスタムカリングでは足りず、オクルージョンカリングを別に用意する
  - 小さな物が大量にある場合は判定自体が重くなるので、空間分割でまとめて判定するとよい
---

## 概要

フラスタムカリングは、カメラの視野(視錐台、フラスタム)の外にあるオブジェクトを、描画処理そのものから除外する最適化テクニック。「画面に映らないものは、そもそも描画しようとしない」というシンプルな考え方で、無駄な描画コストを削減する。多くのゲームエンジンで標準的に自動実行される最適化の1つ。

## 基礎文法

```
カメラの視錐台(フラスタム)の外にあるオブジェクト → 描画をスキップ
カメラの視錐台の内側にあるオブジェクト          → 通常通り描画
```

- 視錐台は、カメラの位置・向き・視野角(FOV)・描画距離(Near/Far Clip)によって定義される、四角錐を切り取ったような立体形状

## つまずきやすい点

- フラスタムカリング自体は「視野に入っているかどうか」だけを見る単純な仕組みであり、別のオブジェクトの背後に隠れている(オクルージョンされている)オブジェクトまでは除外してくれない。視野内にあるが実際には見えないオブジェクトを除外したい場合は、別途「オクルージョンカリング」という仕組みが必要になる
- オブジェクトの当たり判定用のバウンディングボックス(境界を囲む単純な形状)が実際の見た目より大きすぎたり小さすぎたりすると、カリングの判定が不正確になり、本来映るはずのオブジェクトが一瞬消える(または映らないはずのオブジェクトが描画され続ける)ことがある
- 大量の小さなオブジェクトに対して個別にカリング判定を行うと、その判定処理自体のコストが無視できなくなることがある。空間分割構造(階層的なバウンディングボリューム等)を使って、判定自体を効率化する工夫が大規模なシーンでは必要になる

## 実装例(コード)

このエントリはレンダリングの最適化概念が主題のため、コード例の代わりに上記の説明で仕組みを整理しています。
