---
name: "キーフレームアニメーションの基礎(Blender)"
category: DCC
subcategory: "Blender"
summary: "ある時間の値をキーとして記録すると、間が自動で補間されて、アニメーションになる。"
operationSteps:
  - label: "開始のフレームで位置などを決める"
    note: "タイムラインの、最初のフレームに移り、位置や回転を決める"
  - label: "キーフレームを挿入する"
    note: "Iキーで、その時点の値を記録する"
  - label: "別のフレームへ移動して値を変える"
    note: "終わりのフレームへ移り、位置などを変えて、もう一度キーを入れる"
  - label: "再生して確認する"
    note: "間が補間されて、滑らかに動く"
  - label: "グラフエディターで緩急を調整する"
    note: "曲線の形を変えて、動きの勢いと止まり方を整える"
visual:
  kind: timeline
  question: "2 つのキーの間のフレームは、どう動く?"
  duration: 50
  tick: 10
  unit: "フレーム"
  tracks:
    - { id: tx, label: "位置 X(m)", curve: true, range: [0, 4], tone: blue }
  steps:
    - short: "1 フレーム目"
      playhead: 1
      verdict: "最初のフレームへ移り、位置を決める(まだキーはない)"
    - short: "キーを打つ"
      keys: { tx: [{ t: 1, v: 0, label: "X=0" }] }
      verdict: "Iキーでメニューを開き「位置(Location)」を選んで、この時点の値をキーフレーム(◆)として記録する"
    - short: "別のフレーム"
      keys: { tx: [{ t: 1, v: 0, label: "X=0" }, { t: 49, v: 4, label: "X=4" }] }
      playhead: 49
      interp: { tx: ease }
      verdict: "49 フレーム目で X を 4 にして、もう一度キーを打つ"
    - short: "再生"
      playhead: 25
      verdict: "間のフレームは自動で補間される。既定(ベジェ)は、ゆっくり動き出してゆっくり止まる"
    - short: "グラフエディター"
      interp: { tx: linear }
      verdict: "補間をリニアにすると等速になる(グラフエディターで T キーの補間メニュー)"
  summary: "キーは「その時点の値」だけ。間は補間の種類で決まり、グラフエディターで曲線の形を直す。"
tips:
  - 動かないプロパティはキーの入れ忘れを疑い、色で示される項目を確かめる
  - 等速にしたい区間は補間の種類を変え、グラフエディターで曲線を確かめる
  - 最初と最後のキーを先に打ってから、間の動きを足すと全体の長さが崩れない
---

## 概要

**キーフレーム**は、ある時間での値を記録した点。2つのキーの間は、Blenderが**自動で補間**して、アニメーションになる。位置・回転・拡大・色・マテリアルの値など、多くの値にキーを入れられる。

## 基礎文法

| 操作 | 役割 |
| --- | --- |
| I | 現在の値をキーとして挿入する |
| タイムライン | フレームを移動・再生する |
| グラフエディター | 補間の曲線を編集する |

## つまずきやすい点

- キーを入れ忘れたプロパティは、動かない。キーを入れた項目が、色で示される
- 自動補間は、緩やかに始まり終わる。一定の速さにしたいときは、補間の種類を変える
- 操作の名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```python
import bpy

obj = bpy.context.active_object
obj.location = (0, 0, 0)
obj.keyframe_insert(data_path="location", frame=1)
obj.location = (0, 0, 5)
obj.keyframe_insert(data_path="location", frame=48)
```
