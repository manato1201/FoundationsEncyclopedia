---
name: MeshFilterとMeshRendererの基礎
category: ツール別
subcategory: Unity
summary: 形のデータを持つMeshFilterと、それをMaterialで描くMeshRendererの分業。3Dモデル表示の最小構成。
operationSteps:
  - label: GameObjectに2つを付ける
    note: MeshFilterとMeshRendererはセットで使うのが基本
  - label: MeshFilterへMeshを割り当てる
    note: 頂点と面のデータであるMeshアセットを参照する
  - label: MeshRendererへMaterialを割り当てる
    note: 面ごとの見た目を決める。複数マテリアルも持てる
  - label: 描画される範囲を確認する
    note: Boundsがカメラの視錐台の外なら描画自体が省略される
  - label: 影や表示の有無を調整する
    note: 影を落とす・受ける、Renderer自体の有効無効を切り替える
visual:
  kind: graph
  directed: true
  question: 画面にモデルが出るまでに、形と見た目はどこを通る?
  legend:
    - { key: shape, label: 形の担当, tone: blue, mark: 形 }
    - { key: look, label: 見た目の担当, tone: amber, mark: 見 }
    - { key: drawn, label: 描画された, tone: green, mark: 描 }
  nodes:
    - { id: mesh, label: Mesh, x: 8, y: 25 }
    - { id: filter, label: MeshFilter, x: 38, y: 25 }
    - { id: renderer, label: MeshRenderer, x: 68, y: 50 }
    - { id: material, label: Material, x: 38, y: 78 }
    - { id: screen, label: 画面, x: 92, y: 50 }
  edges:
    - { from: mesh, to: filter }
    - { from: filter, to: renderer }
    - { from: material, to: renderer }
    - { from: renderer, to: screen }
  steps:
    - short: 2つを付ける
      focus: [filter, renderer]
      verdict: GameObjectにMeshFilterとMeshRendererを付ける。どちらか片方では表示されない
    - short: Mesh割り当て
      nodes: { mesh: shape, filter: shape }
      edges: { "mesh>filter": shape }
      notes: { mesh: 頂点と面 }
      verdict: MeshFilterはMeshアセットへの参照だけを持つ。形のデータ自体はアセット側にある
    - short: Material割り当て
      nodes: { material: look, renderer: look }
      edges: { "material>renderer": look }
      notes: { material: 色と質感 }
      verdict: MeshRendererはMaterialを持ち、形をどう描くかを決める
    - short: 範囲確認
      focus: [renderer]
      notes: { renderer: Bounds判定 }
      verdict: RendererはBoundsで画面内かを判定し、外なら描画を省略する
    - short: 表示調整
      nodes: { screen: drawn }
      edges: { "filter>renderer": drawn, "renderer>screen": drawn }
      verdict: ○ 形と見た目がRendererで合流して初めて画面に出る。影の設定もRenderer側にある
  summary: MeshFilterが形への参照、MeshRendererが見た目と描画の担当。2つそろって表示される。
tips:
  - 表示されないときは、MeshとMaterialの両方が割り当てられているか確かめる
  - Meshを差し替えるだけならMeshFilter側、色替えはRenderer側と分けて考えるとよい
  - 動かしたのに消える場合は、Boundsが実形状と合っているか確かめる
---

## 概要

Unityで3Dモデルを表示する最小構成は、**MeshFilter**と**MeshRenderer**の2コンポーネント。MeshFilterは形のデータ（Meshアセット）への参照を持ち、MeshRendererはMaterialを使ってその形を描画する。

CubeやSphereなどの基本図形をシーンに置くと、この2つが付いた状態で作られる。インポートしたモデルも、内部的には同じ構成のGameObjectの集まりになっている。

## 仕組み

- **Mesh**: 頂点・面（三角形）・UV・法線などのデータを持つアセット。形そのもの
- **MeshFilter**: `sharedMesh` でMeshを参照するだけの入れ物。描画はしない
- **MeshRenderer**: Materialの割り当て、影を落とす／受ける設定、描画順などを担当する
- **Bounds**: Rendererは形状を囲む箱（Bounds）を持ち、カメラの視錐台の外にあると描画を省略する（カリング）
- Meshに複数のサブメッシュがある場合、RendererのMaterials欄に複数Materialを割り当てて部位ごとに描き分けられる

具体例として、同じMeshを参照する木を100本置いても、形のデータは1つを共有する。大きさや向きの違いは各GameObjectのTransformが担う。

## 実装例(コード)

```csharp
using UnityEngine;

public class SwapMesh : MonoBehaviour
{
    [SerializeField] private MeshFilter meshFilter;
    [SerializeField] private MeshRenderer meshRenderer;
    [SerializeField] private Mesh otherMesh;
    [SerializeField] private Material otherMaterial;

    public void Swap()
    {
        // 形の差し替えはMeshFilter、見た目の差し替えはMeshRenderer
        meshFilter.sharedMesh = otherMesh;
        meshRenderer.sharedMaterial = otherMaterial; // 複数Material時は先頭だけが替わる
    }

    public void SetVisible(bool visible)
    {
        // Rendererを無効にすると描画だけ止まる
        // 当たり判定(Collider)は別コンポーネントなので影響しない
        meshRenderer.enabled = visible;
    }
}
```

`sharedMesh` / `sharedMaterial` はアセットへの参照の差し替えであり、元のアセット自体は書き換わらない。

## よくある誤解

- **「MeshFilterが描画している」**: 描画はRendererの仕事。Filterだけ付けても画面には出ない
- **「非表示にしたら当たり判定も消える」**: Rendererの無効化は描画だけ。Colliderは別に無効化する必要がある
- **「Meshを書き換えるとその1体だけ変わる」**: 共有Meshの頂点を直接書き換えると、参照する全員に影響する。個別に変えるなら複製が要る

## まとめ

形はMeshFilter経由でMeshアセットを参照し、見た目と描画はMeshRendererが担当する。この分業を押さえると、差し替え・非表示・カリングの問題を切り分けやすくなる。
