---
name: Procedural Mesh(コードでMesh生成)の基礎
category: ツール別
subcategory: Unity
summary: 頂点・三角形・UVをコードで組み立ててMeshを作る方法。地形・軌跡・変形する面など、実行時に形が決まる場面で使う。
operationSteps:
  - label: 頂点の配列を用意する
    note: 形の角になる点の座標をVector3の配列で決める
  - label: 三角形の並びを決める
    note: 頂点番号を3つずつ組み、面の向きが表になる順序にする
  - label: UVを割り当てる
    note: 各頂点にテクスチャ上の対応位置を与える
  - label: 法線とBoundsを計算する
    note: RecalculateNormalsとRecalculateBoundsで光とカリングを整える
  - label: MeshFilterへ渡す
    note: 作ったMeshを割り当てると画面に表示される
visual:
  kind: mesh
  view: front
  question: 四角形1枚は、頂点4つと三角形2つでどう作る?
  legend:
    - { key: first, label: 1つ目の三角形, tone: blue, mark: 1 }
    - { key: second, label: 2つ目の三角形, tone: green, mark: 2 }
  verts:
    a: [-0.5, -0.5, 0]
    b: [0.5, -0.5, 0]
    c: [-0.5, 0.5, 0]
    d: [0.5, 0.5, 0]
  steps:
    - short: 頂点を用意
      select: { verts: [a, b, c, d] }
      callout: { value: "4 頂点" }
      verdict: 左下a・右下b・左上c・右上dの4頂点を置く。まだ面はない
    - short: 三角形を決める
      add:
        faces:
          tri1: [a, c, b]
          tri2: [c, d, b]
      select: { faces: [tri1, tri2] }
      state: { tri1: first, tri2: second }
      callout: { value: "2 面" }
      verdict: a・c・bとc・d・bの2枚で四角形を作る。並び順が面の表裏を決める
    - short: UVを割り当て
      select: { faces: [tri1, tri2] }
      state: { tri1: first, tri2: second }
      callout: { value: "UV 0〜1" }
      verdict: 各頂点にUVを対応付ける。左下が(0,0)、右上が(1,1)でテクスチャ全体が張られる
    - short: 法線とBounds
      select: {}
      state: { tri1: first, tri2: second }
      verdict: RecalculateNormalsで光の当たり方、RecalculateBoundsで描画範囲を整える
    - short: Filterへ渡す
      verdict: ○ MeshFilterへ割り当てると、コードで作った四角形が画面に表示される
  summary: Meshは頂点・三角形・UVの配列。三角形の並び順が面の表裏を決める。
tips:
  - 面が見えないときは、三角形の頂点順序が裏向きになっていないか確かめる
  - 形を変えたら法線とBoundsを計算し直し、光とカリングのずれを防ぐ
  - 毎フレーム作り直す場合は、配列の再利用で無駄な確保を減らすとよい
---

## 概要

**Procedural Mesh**は、モデリングツールで作ったアセットではなく、コードで頂点・三角形・UVの配列を組み立ててMeshを生成する方法。実行時に形が決まる地形、剣の軌跡、波打つ水面、グラフの面などに使う。

表示側の構成は[MeshFilterとMeshRenderer](/foundations/unity-mesh-filter-renderer-basics)と同じで、作ったMeshをMeshFilterへ渡すだけ。

## 仕組み

- **vertices**: 頂点座標の配列。形の角になる点の一覧
- **triangles**: 頂点番号を3つずつ並べた配列。3つで三角形1枚になる。四角形は三角形2枚で作る
- **uv**: 各頂点がテクスチャのどこに対応するか（0〜1の座標）
- 三角形の頂点の並び順が面の表裏を決める。裏向きの面は通常描画されない
- **RecalculateNormals**: 面の向きから法線を計算し、光の当たり方を整える
- **RecalculateBounds**: 形状を囲む箱を計算し直す。これが実形状と合わないと、画面内でも消えることがある

具体例として、地面の凹凸を高さマップから作る場合、格子状に頂点を並べて高さを変え、隣り合う4頂点ごとに三角形2枚を張っていく。

## 実装例(コード)

```csharp
using UnityEngine;

[RequireComponent(typeof(MeshFilter))]
public class QuadMesh : MonoBehaviour
{
    private void Awake()
    {
        Mesh mesh = new Mesh { name = "ProceduralQuad" };

        // 左下・右下・左上・右上の4頂点
        mesh.vertices = new[]
        {
            new Vector3(-0.5f, -0.5f, 0f),
            new Vector3( 0.5f, -0.5f, 0f),
            new Vector3(-0.5f,  0.5f, 0f),
            new Vector3( 0.5f,  0.5f, 0f),
        };

        // 三角形2枚。並び順が表向きになるようにする
        mesh.triangles = new[] { 0, 2, 1, 2, 3, 1 };

        mesh.uv = new[]
        {
            new Vector2(0f, 0f),
            new Vector2(1f, 0f),
            new Vector2(0f, 1f),
            new Vector2(1f, 1f),
        };

        mesh.RecalculateNormals();
        mesh.RecalculateBounds();

        GetComponent<MeshFilter>().sharedMesh = mesh;
    }
}
```

同じGameObjectにMeshRendererとMaterialが付いていれば、この四角形が表示される。

## よくある誤解

- **「四角形の面を直接作れる」**: Meshの面は三角形が単位。四角形は三角形2枚の組み合わせ
- **「頂点を置けば面になる」**: trianglesで結び方を指定して初めて面になる
- **「Boundsは自動で常に合う」**: 頂点を書き換えたら計算し直さないと、カリングの判定がずれる

## まとめ

Procedural Meshは頂点・三角形・UVの配列をコードで組み立てる方法。三角形の順序で表裏が決まり、法線とBoundsの再計算までが一式になる。
