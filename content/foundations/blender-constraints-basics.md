---
name: オブジェクトコンストレイントの基礎(Blender)
category: DCC
subcategory: Blender
summary: コンストレイントは、別のオブジェクト(ターゲット)の位置や回転を追わせる・制限する仕組み。親子付けとは別の関係。
operationSteps:
  - label: 制約を付ける側とターゲットを決める
    note: 動かされる側のオブジェクトを選び、追う相手(ターゲット)を決める
  - label: Copy Locationなどの制約を追加し、ターゲットを指定する
    note: オブジェクトコンストレイントプロパティから制約を足し、Target欄に相手を設定すると、その位置へ引き寄せられる
  - label: Influenceで効き具合を調整する
    note: 1で完全追従、0.5で半分だけ追従、0で無効になる
  - label: ターゲットを動かして追従を確認する
    note: 半分追従のまま、ターゲットの移動量の半分だけ動くか確かめる
  - label: Influenceを戻して確認する
    note: 1に戻すと完全に重なる。複数の制約は上から順に評価されるので、重ねたときの結果も確かめる
visual:
  kind: timeline
  question: Influenceを変えると、追従する側はどれだけ動く?
  duration: 4
  tick: 1
  unit: 段
  tracks:
    - { id: target, label: "ターゲット X", curve: true, range: [0, 20], tone: cyan }
    - { id: follower, label: "追従側 X", curve: true, range: [0, 20], tone: violet }
    - { id: influence, label: "Influence", curve: true, range: [0, 1], tone: amber }
  spans:
    - { id: follow, from: 1, to: 4, label: "Copy Locationの制約が効く区間", tone: violet, hidden: true }
  steps:
    - short: 対象を決める
      playhead: 0
      interp: { target: step, follower: step, influence: step }
      keys:
        target: [{ t: 0, v: 10, label: "X=10" }]
        follower: [{ t: 0, v: 0, label: "X=0" }]
      verdict: ターゲットはX=10、追従側はX=0。まだ関係はなく、別々に動く
    - short: 制約を追加
      playhead: 1
      reveal: [follow]
      keys:
        target: [{ t: 0, v: 10, label: "X=10" }, { t: 1, v: 10, label: "X=10" }]
        follower: [{ t: 0, v: 0, label: "X=0" }, { t: 1, v: 10, label: "X=10" }]
        influence: [{ t: 1, v: 1, label: "1" }]
      verdict: Copy Locationにターゲットを指定すると、追従側がX=10へ引き寄せられる
    - short: Influence 0.5
      playhead: 2
      focus: [follower, influence]
      keys:
        target: [{ t: 0, v: 10, label: "X=10" }, { t: 1, v: 10, label: "X=10" }, { t: 2, v: 10, label: "X=10" }]
        follower: [{ t: 0, v: 0, label: "X=0" }, { t: 1, v: 10, label: "X=10" }, { t: 2, v: 5, label: "X=5" }]
        influence: [{ t: 1, v: 1, label: "1" }, { t: 2, v: 0.5, label: "0.5" }]
      verdict: Influenceを0.5にすると追従は半分になり、X=5で止まる
    - short: ターゲットを動かす
      playhead: 3
      focus: [target, follower]
      keys:
        target: [{ t: 0, v: 10, label: "X=10" }, { t: 1, v: 10, label: "X=10" }, { t: 2, v: 10, label: "X=10" }, { t: 3, v: 20, label: "X=20" }]
        follower: [{ t: 0, v: 0, label: "X=0" }, { t: 1, v: 10, label: "X=10" }, { t: 2, v: 5, label: "X=5" }, { t: 3, v: 10, label: "X=10" }]
        influence: [{ t: 1, v: 1, label: "1" }, { t: 2, v: 0.5, label: "0.5" }, { t: 3, v: 0.5, label: "0.5" }]
      verdict: ターゲットをX=20へ動かすと、半分追従のまま追従側はX=10になる
    - short: 確認
      playhead: 4
      focus: [target, follower, influence]
      keys:
        target: [{ t: 0, v: 10, label: "X=10" }, { t: 1, v: 10, label: "X=10" }, { t: 2, v: 10, label: "X=10" }, { t: 3, v: 20, label: "X=20" }, { t: 4, v: 20, label: "X=20" }]
        follower: [{ t: 0, v: 0, label: "X=0" }, { t: 1, v: 10, label: "X=10" }, { t: 2, v: 5, label: "X=5" }, { t: 3, v: 10, label: "X=10" }, { t: 4, v: 20, label: "X=20" }]
        influence: [{ t: 1, v: 1, label: "1" }, { t: 2, v: 0.5, label: "0.5" }, { t: 3, v: 0.5, label: "0.5" }, { t: 4, v: 1, label: "1" }]
      verdict: ○ Influenceを1に戻すと完全に重なる。効き具合は数値で連続に調整できる
  summary: 制約はターゲットとの関係を保ち続け、Influenceがその効き具合を0〜1で調整する。
tips:
  - 効かないときは、ターゲットの指定漏れとInfluenceが0になっていないかを先に確かめる
  - 元の位置との差を保ちたい場合は、Offset系の設定がある制約かを確認する
  - 互いに追わせる循環参照を作ると評価が破綻するので、関係は一方向に保つ
---

## 概要

**オブジェクトコンストレイント**は、あるオブジェクトの位置・回転・拡大を、別のオブジェクト(**ターゲット**)の動きに追わせたり、範囲内に制限したりする仕組み。[ペアレント(親子付け)](/foundations/blender-parenting-basics)が階層そのものを変えるのに対し、コンストレイントは階層を変えずに「関係」だけを足す。

代表例は、位置をコピーするCopy Location、常に対象を向くTrack To、移動範囲を制限するLimit Location、親子付けに近いChild Ofなど。ボーンにも同じ考え方のボーンコンストレイントがあり、IKなどはそちらで組む。

## 仕組み

| 要素 | 意味 |
| --- | --- |
| Target | 追う相手のオブジェクト(ボーンの場合はボーン名も指定) |
| Influence | 効き具合。1で完全、0で無効、中間値で部分的に効く |
| 制約の並び順 | 複数の制約は上から順に評価され、結果が次の入力になる |
| Space | ワールド座標で見るか、ローカル座標で見るかの指定 |

## 具体例

カメラがキャラクターを追う場面では、カメラにCopy Locationを付け、Influenceを0.5にすると、キャラクターの移動の半分だけカメラが付いていく。上の図のように、ターゲットが10動けば追従側は5だけ動く。Influenceにキーフレームを打てば、追従の強さを時間で変えることもできる。

## つまずきやすい点(よくある誤解)

- 親子付けではないので、アウトライナーの階層は変わらない。関係は制約の一覧でしか見えない
- Copy Locationは既定ではターゲットの位置そのものに重なる。元のずれを保ちたい場合はOffset設定を確認する
- 制約を重ねると評価順で結果が変わる。「効いていない」のではなく後段に上書きされていることがある
- AがBを追い、BがAを追う循環参照は依存関係のループになり、正しく評価できない

## 実装例(コード)

```python
import bpy

obj = bpy.context.active_object
target = bpy.data.objects["Target"]          # 追う相手
con = obj.constraints.new(type="COPY_LOCATION")
con.target = target
con.influence = 0.5                          # 半分だけ追従させる
```

## まとめ

コンストレイントは「階層を変えずに動きの関係を足す」道具。ターゲット・Influence・評価順の3つを押さえれば、追従も制限も同じ考え方で扱える。
