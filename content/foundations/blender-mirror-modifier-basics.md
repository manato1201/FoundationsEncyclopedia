---
name: ミラーモディファイアの基礎(Blender)
category: DCC
subcategory: Blender
summary: 半分だけ作った形を、軸を境に反対側へ複製する。左右対称のモデルを、半分の作業で作れる。
operationSteps:
- label: 半分の形を作る
  note: 中心の面は開けたまま、片側だけをモデリングする
- label: ミラーモディファイアを追加する
  note: モディファイアの一覧からMirrorを選ぶ
- label: 鏡の軸を選ぶ
  note: 左右方向ならX軸を選び、反対側が現れるか確かめる
- label: 中心の頂点を確かめる
  note: Clippingを有効にし、中心を越えて動かないようにする
- label: 適用するか残すか決める
  note: 対称のまま編集を続けるなら、適用せずに残す
visual:
  kind: mesh
  question: 5面の半分の箱にミラーを付けると、面はいくつになる?
  view: iso
  legend:
  - key: done
    label: 確定
    tone: green
    mark: 済
  verts:
    a:
    - -1
    - 0
    - 0
    b:
    - 0
    - 0
    - 0
    c:
    - 0
    - 0
    - 1
    d:
    - -1
    - 0
    - 1
    e:
    - -1
    - 1
    - 0
    f:
    - 0
    - 1
    - 0
    g:
    - 0
    - 1
    - 1
    h:
    - -1
    - 1
    - 1
  faces:
    outer:
    - a
    - d
    - h
    - e
    bottom:
    - a
    - b
    - c
    - d
    top:
    - e
    - f
    - g
    - h
    front:
    - d
    - c
    - g
    - h
    back:
    - a
    - b
    - f
    - e
  steps:
  - short: 半分を作る
    callout:
      value: 5 面
    verdict: 中心(x=0)の面を開けた半分の箱。面は5つ
  - short: 追加
    select:
      faces:
      - outer
    verdict: Mirrorモディファイアを追加する。元の形はまだ半分のまま
  - short: 軸を選ぶ
    add:
      verts:
        a2:
        - 1
        - 0
        - 0
        d2:
        - 1
        - 0
        - 1
        e2:
        - 1
        - 1
        - 0
        h2:
        - 1
        - 1
        - 1
      faces:
        outer2:
        - a2
        - d2
        - h2
        - e2
        bottom2:
        - b
        - a2
        - d2
        - c
        top2:
        - f
        - e2
        - h2
        - g
        front2:
        - c
        - d2
        - h2
        - g
        back2:
        - b
        - a2
        - e2
        - f
    select:
      faces:
      - outer2
      - bottom2
      - top2
      - front2
      - back2
    callout:
      value: +5 面
    verdict: X軸を境に反対側が複製され、面は合計10になる(上面などは左右に分かれる)
  - short: 中心を確認
    select:
      verts:
      - b
      - c
      - f
      - g
    verdict: 中心の頂点は鏡面上にある。Clippingで反対側へ越えられなくできる
  - short: 判断
    state:
      outer: done
      bottom: done
      top: done
      front: done
      back: done
      outer2: done
      bottom2: done
      top2: done
      front2: done
      back2: done
    select: {}
    callout:
      value: 10 面
    verdict: ○ 半分の編集で全体が保たれる。適用しなければ対称のまま直し続けられる
  summary: 既定では鏡面は原点を通る。中心の面を開け、原点の位置を正しく置くのが前提になる。
tips:
- 既定では鏡面は原点を通るので、先に原点の位置を中心へ合わせておく(Mirror Object指定時を除く)
- 中心に面を残すと内部に不要な面ができるので、半分の形では中心を開けておく
- 適用すると左右を別々に編集できる代わりに、対称の自動維持は失われる
---

## 概要

**ミラーモディファイア**は、形を軸を境に**反対側へ複製**する。顔や乗り物のような左右対称のモデルは、半分だけ作れば全体が保たれる。元の形を編集すると反対側にも即座に反映される。鏡面はオブジェクトの**原点**を通るため、[原点の設定](/foundations/blender-set-origin-basics)が前提になる。

## 仕組み

| 設定 | 意味 |
| --- | --- |
| Axis | 鏡の軸。左右対称なら通常X軸 |
| Clipping | 中心の頂点が鏡面を越えて動くのを防ぐ |
| Merge | 鏡面に近い頂点を、中心で結合する |
| Mirror Object | 別のオブジェクトの位置・向きを鏡面の基準にする |

上の例では5面の半分が複製され、評価後の面は10になる。上面・底面・前後面は左右に分かれた2面として残る。

## つまずきやすい点

- 原点が中心からずれると、反対側との間に隙間や重なりができる
- 中心の面を閉じたままだと、内部に面が残って陰影や書き出しで問題になることがある
- 操作の名前や場所は、バージョンによって異なる場合がある

## 操作例

1. 立方体を半分に切り、中心の面を削除して片側だけにする。
2. Mirrorモディファイアを追加し、X軸を選んで反対側が現れるか確かめる。
3. Clippingを有効にし、中心の頂点を動かして越えられないことを確認する。
4. 片側の頂点を編集し、反対側へ反映されることを確かめる。
