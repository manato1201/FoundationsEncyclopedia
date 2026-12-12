---
name: Python API(bpy)の基礎
category: DCC
subcategory: Blender
masteryBadge: review
summary: Blenderの内部構造そのものがPythonから直接操作できるよう設計された、拡張性の高いスクリプティング環境。
operationSteps:
  - label: "スクリプトの画面を開く"
    note: "テキストエディターと、Pythonコンソールを使えるようにする"
  - label: "bpyモジュールを読み込む"
    note: "`import bpy` で、Blenderの機能へアクセスする"
  - label: "データを読む"
    note: "bpy.dataやbpy.contextから、オブジェクトやシーンの情報を取得する"
  - label: "プロパティを変更する"
    note: "位置・名前・マテリアルなどの値を、コードから書き換える"
  - label: "オペレーターを実行する"
    note: "bpy.opsで、メニューの操作と同じ処理を実行する"
  - label: "繰り返し作業を自動化する"
    note: "ループで、多数のオブジェクトに同じ処理を行う"
visual:
  kind: trace
  question: bpyで立方体を作って動かすと、値はどう変わる?
  language: python
  code: |-
    import bpy

    bpy.ops.mesh.primitive_cube_add(
        size=2, location=(0, 0, 0))
    cube = bpy.context.active_object
    print(cube.name, cube.location.z)
    cube.location.z = 5
    for obj in bpy.data.objects:
        print(obj.name, obj.type)
  vars:
  - id: cube
    label: cube
  - id: z
    label: location.z
  - id: objs
    label: objects
  panes:
  - vars
  - output
  steps:
  - short: 画面を開く
    line: 1
    verdict: テキストエディターと Python コンソールで、コードと結果を見ながら書く
  - short: import
    line: 1
    set:
      objs: Camera, Light, Cube
    verdict: import bpy で、シーンのデータと操作の両方へアクセスできる
  - short: データを読む
    line: 3
    set:
      cube: Cube.001
      objs: …+ Cube.001
    verdict: primitive_cube_add で立方体を作り、active_object でその実体を受け取る
  - short: プロパティ変更
    line: 7
    set:
      z: '5'
    output: Cube.001 0.0
    verdict: cube.location.z = 5 と書くだけで、立方体が上に5移動する
  - short: オペレーター
    line: 3
    verdict: △ bpy.ops はメニュー操作と同じ処理だが、UIの状態(モード等)に依存することがある
  - short: 自動化
    line: 8
    output: 'Camera CAMERA

      Light LIGHT

      Cube MESH

      Cube.001 MESH'
    verdict: ○ bpy.data.objects をループすれば、全オブジェクトに同じ処理を一括でかけられる
  summary: bpy.data はデータへ直接、bpy.ops はメニュー操作へ。繰り返し作業はループで自動化する。
tips:
  - バックグラウンド実行で動かす処理は、UI依存のbpy.opsではなくbpy.data系で書くと壊れにくい。
  - APIはバージョンで名前や引数が変わるので、対象バージョンをbl_info等に明記しておく。
  - 重い処理はメインスレッドを止めてUIが固まるため、モーダルやタイマーで分割実行する。
---

## 概要

Blenderは、UI操作を含むほぼ全ての機能がPythonの`bpy`モジュールを通じてアクセスできるよう設計されている。[Maya Python API](/foundations/maya-python-scripting-basics)と同様に、繰り返し作業の自動化やカスタムツール(アドオン)の作成に使われる。

## 基礎文法

```python
import bpy

# 立方体を作成し、位置を設定する
bpy.ops.mesh.primitive_cube_add(size=2, location=(0, 0, 0))
cube = bpy.context.active_object
cube.location.z = 5

# シーン内の全オブジェクトを走査する
for obj in bpy.data.objects:
    print(obj.name, obj.type)
```

- `bpy.ops`: メニュー操作に相当する「オペレーター」を実行するAPI(UIの状態に依存することがある)
- `bpy.data`: シーンのデータ(オブジェクト、メッシュ、マテリアル等)へ直接アクセスするAPI(UIの状態に依存しない)

## つまずきやすい点

- `bpy.ops`系のAPIは、現在のUIコンテキスト(どのエリアがアクティブか、どのモードか)に依存して動作することがある。バックグラウンドで実行するスクリプト(UIを介さない自動処理)からは正しく動かないことがあり、その場合は`bpy.data`系のAPIで代替する必要がある
- Blenderのバージョンアップに伴い、APIの名前や引数が変更されることが比較的頻繁にある。あるバージョンで書かれたスクリプトが、別のバージョンではそのまま動かないことがあり、アドオンの保守コストに直結する
- スクリプトの実行がBlenderのメインスレッドをブロックするため、時間のかかる処理をそのまま実行するとUIがフリーズしたように見える。長時間の処理はモーダルオペレーターやタイマーを使って分割実行する設計が必要になることがある

## 実装例(コード)

```python
# シンプルなアドオンの雛形
bl_info = {"name": "My Tool", "blender": (4, 0, 0), "category": "Object"}

import bpy

class SimpleOperator(bpy.types.Operator):
    bl_idname = "object.simple_operator"
    bl_label = "Simple Operator"

    def execute(self, context):
        self.report({'INFO'}, "実行されました")
        return {'FINISHED'}
```
