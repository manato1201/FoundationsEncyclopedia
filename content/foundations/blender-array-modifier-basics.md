---
name: 配列モディファイアの基礎(Blender)
category: DCC
subcategory: Blender
summary: 同じ形を指定した個数だけ、一定の間隔で並べる。柵・階段・ボルトの列を、1つの形から作れる。
operationSteps:
- label: 元の立方体を選ぶ
  note: 並べたい形を1つ用意する
- label: Arrayを追加して個数を3にする
  note: モディファイアの一覧からArrayを選び、Countを3、Relative OffsetのXを1.2にする
- label: 間隔を調整する
  note: Relative OffsetのXを1.5へ上げ、形の大きさに対する間隔を決める
- label: 個数を5に増やす
  note: Countを変えるだけで、列が伸びることを確かめる
- label: 適用するか残すか決める
  note: 個数を後から変えるなら、適用せずに残す
visual:
  kind: mesh
  question: Countを3から5に変えると、面はいくつ増える?
  view: iso
  legend:
  - key: done
    label: 確定
    tone: green
    mark: 済
  verts:
    aa:
    - -0.5
    - 0
    - -0.5
    ab:
    - 0.5
    - 0
    - -0.5
    ac:
    - 0.5
    - 0
    - 0.5
    ad:
    - -0.5
    - 0
    - 0.5
    ae:
    - -0.5
    - 1
    - -0.5
    af:
    - 0.5
    - 1
    - -0.5
    ag:
    - 0.5
    - 1
    - 0.5
    ah:
    - -0.5
    - 1
    - 0.5
  faces:
    abottom:
    - aa
    - ab
    - ac
    - ad
    atop:
    - ae
    - af
    - ag
    - ah
    afront:
    - ad
    - ac
    - ag
    - ah
    aback:
    - aa
    - ab
    - af
    - ae
    aleft:
    - aa
    - ad
    - ah
    - ae
    aright:
    - ab
    - ac
    - ag
    - af
  steps:
  - short: 元を選ぶ
    select:
      faces:
      - abottom
      - atop
      - afront
      - aback
      - aleft
      - aright
    callout:
      value: 6 面
    verdict: 立方体1つで6面。これを列に並べる
  - short: Count 3
    add:
      verts:
        ba:
        - 0.7
        - 0
        - -0.5
        bb:
        - 1.7
        - 0
        - -0.5
        bc:
        - 1.7
        - 0
        - 0.5
        bd:
        - 0.7
        - 0
        - 0.5
        be:
        - 0.7
        - 1
        - -0.5
        bf:
        - 1.7
        - 1
        - -0.5
        bg:
        - 1.7
        - 1
        - 0.5
        bh:
        - 0.7
        - 1
        - 0.5
        ca:
        - 1.9
        - 0
        - -0.5
        cb:
        - 2.9
        - 0
        - -0.5
        cc:
        - 2.9
        - 0
        - 0.5
        cd:
        - 1.9
        - 0
        - 0.5
        ce:
        - 1.9
        - 1
        - -0.5
        cf:
        - 2.9
        - 1
        - -0.5
        cg:
        - 2.9
        - 1
        - 0.5
        ch:
        - 1.9
        - 1
        - 0.5
      faces:
        bbottom:
        - ba
        - bb
        - bc
        - bd
        btop:
        - be
        - bf
        - bg
        - bh
        bfront:
        - bd
        - bc
        - bg
        - bh
        bback:
        - ba
        - bb
        - bf
        - be
        bleft:
        - ba
        - bd
        - bh
        - be
        bright:
        - bb
        - bc
        - bg
        - bf
        cbottom:
        - ca
        - cb
        - cc
        - cd
        ctop:
        - ce
        - cf
        - cg
        - ch
        cfront:
        - cd
        - cc
        - cg
        - ch
        cback:
        - ca
        - cb
        - cf
        - ce
        cleft:
        - ca
        - cd
        - ch
        - ce
        cright:
        - cb
        - cc
        - cg
        - cf
    select: {}
    callout:
      value: +12 面
    verdict: ArrayでCountを3、倍率を1.2にすると、立方体が3つ並び面は18になる
  - short: 間隔
    move:
      ba:
      - 1.0
      - 0
      - -0.5
      bb:
      - 2.0
      - 0
      - -0.5
      bc:
      - 2.0
      - 0
      - 0.5
      bd:
      - 1.0
      - 0
      - 0.5
      be:
      - 1.0
      - 1
      - -0.5
      bf:
      - 2.0
      - 1
      - -0.5
      bg:
      - 2.0
      - 1
      - 0.5
      bh:
      - 1.0
      - 1
      - 0.5
      ca:
      - 2.5
      - 0
      - -0.5
      cb:
      - 3.5
      - 0
      - -0.5
      cc:
      - 3.5
      - 0
      - 0.5
      cd:
      - 2.5
      - 0
      - 0.5
      ce:
      - 2.5
      - 1
      - -0.5
      cf:
      - 3.5
      - 1
      - -0.5
      cg:
      - 3.5
      - 1
      - 0.5
      ch:
      - 2.5
      - 1
      - 0.5
    verdict: 間隔の倍率を1.2から1.5に上げると、中心の距離が1.5になり隙間が0.5になる
  - short: Count 5
    add:
      verts:
        da:
        - 4.0
        - 0
        - -0.5
        db:
        - 5.0
        - 0
        - -0.5
        dc:
        - 5.0
        - 0
        - 0.5
        dd:
        - 4.0
        - 0
        - 0.5
        de:
        - 4.0
        - 1
        - -0.5
        df:
        - 5.0
        - 1
        - -0.5
        dg:
        - 5.0
        - 1
        - 0.5
        dh:
        - 4.0
        - 1
        - 0.5
        ea:
        - 5.5
        - 0
        - -0.5
        eb:
        - 6.5
        - 0
        - -0.5
        ec:
        - 6.5
        - 0
        - 0.5
        ed:
        - 5.5
        - 0
        - 0.5
        ee:
        - 5.5
        - 1
        - -0.5
        ef:
        - 6.5
        - 1
        - -0.5
        eg:
        - 6.5
        - 1
        - 0.5
        eh:
        - 5.5
        - 1
        - 0.5
      faces:
        dbottom:
        - da
        - db
        - dc
        - dd
        dtop:
        - de
        - df
        - dg
        - dh
        dfront:
        - dd
        - dc
        - dg
        - dh
        dback:
        - da
        - db
        - df
        - de
        dleft:
        - da
        - dd
        - dh
        - de
        dright:
        - db
        - dc
        - dg
        - df
        ebottom:
        - ea
        - eb
        - ec
        - ed
        etop:
        - ee
        - ef
        - eg
        - eh
        efront:
        - ed
        - ec
        - eg
        - eh
        eback:
        - ea
        - eb
        - ef
        - ee
        eleft:
        - ea
        - ed
        - eh
        - ee
        eright:
        - eb
        - ec
        - eg
        - ef
    callout:
      value: +12 面
    verdict: Countを5にすると立方体が2つ増え、面は30になる
  - short: 判断
    state:
      abottom: done
      atop: done
      afront: done
      aback: done
      aleft: done
      aright: done
      bbottom: done
      btop: done
      bfront: done
      bback: done
      bleft: done
      bright: done
      cbottom: done
      ctop: done
      cfront: done
      cback: done
      cleft: done
      cright: done
      dbottom: done
      dtop: done
      dfront: done
      dback: done
      dleft: done
      dright: done
      ebottom: done
      etop: done
      efront: done
      eback: done
      eleft: done
      eright: done
    callout:
      value: 30 面
    verdict: ○ 1つの形と個数・間隔だけで列が決まる。適用しなければ後から変えられる
  summary: 個数と間隔がパラメータになる。元の形を直せば、列全体に反映される。
tips:
- Relative Offsetは形の大きさに対する倍率なので、元の形を変えると間隔も変わる
- 適用すると個々の形を編集できる代わりに、個数や間隔は変えられなくなる
- ミラーと組み合わせるときは、モディファイアの順序で結果が変わる
---

## 概要

**配列モディファイア(Array)**は、同じ形を**個数と間隔**のパラメータで並べる。柵の支柱、階段、ねじの列のように、等間隔の繰り返しを1つの形から作れる。元の形を編集すれば列全体に反映され、Countを変えるだけで列の長さが変わる。

## 仕組み

| 間隔の種類 | 基準 |
| --- | --- |
| Relative Offset | 形の大きさに対する倍率。1.5なら中心距離は大きさの1.5倍 |
| Constant Offset | 固定の距離 |
| Object Offset | 別のオブジェクトの位置・回転・拡大を使う。螺旋状の配置に使える |

上の例では1辺1の立方体を倍率1.5で並べ、中心距離1.5・隙間0.5にした。Countが5なら面は6×5で30になる。

## つまずきやすい点

- 倍率が1より小さいと形同士が重なる。隙間が欲しいときは1より大きくする
- モディファイアの順序によって、配列してから曲げるか、曲げてから配列するかが変わる
- 操作の名前や場所は、バージョンによって異なる場合がある

## 操作例

1. 立方体を1つ作り、Arrayモディファイアを追加する。
2. Countを5にし、Relative OffsetのXを1.5にして隙間を確かめる。
3. 元の立方体の形を編集し、列全体へ反映されることを確認する。
4. Object Offsetに切り替え、基準オブジェクトを回して螺旋状の配置を試す。
