---
name: GPU Instancingの基礎
category: ツール別
subcategory: Unity
summary: 同じMeshとMaterialの大量コピーを、少ない描画命令でまとめて描く仕組み。木・草・弾のような大量配置に向く。
operationSteps:
  - label: 同じ見た目の大量配置を確認する
    note: MeshとMaterialが共通するオブジェクトが対象になる
  - label: MaterialでInstancingを有効化する
    note: Enable GPU Instancingにチェックを入れる。シェーダーの対応も要る
  - label: 描画命令の数を比べる
    note: 個別描画とまとめた描画で命令数がどう変わるか見る
  - label: 位置の違いは行列で渡す
    note: 各コピーの位置・回転・大きさはインスタンスごとのデータになる
  - label: 向かない条件を確認する
    note: Materialがばらばら、影やライトの条件次第ではまとまらない
visual:
  kind: compare
  question: 同じ木を100本描くとき、描画命令はいくつになる?
  approx: 点灯数は描画命令の目安(50マス満点)
  columns:
    - { id: normal, label: 個別に描く, tag: NORMAL, tone: amber, units: { count: 50, cols: 10, label: 描画命令 } }
    - { id: instanced, label: Instancing有効, tag: INSTANCING, tone: green, units: { count: 50, cols: 10, label: 描画命令 } }
  steps:
    - short: 大量配置
      cells:
        normal: { lit: 50, order: all, text: "約100回" }
        instanced: { lit: 50, order: all, text: "まだ約100回" }
      verdict: 同じMesh・同じMaterialの木が100本ある。まだどちらも100回描いている
    - short: 有効化
      cells:
        normal: { lit: 50, order: all, text: "約100回" }
        instanced: { lit: 1, order: all, mark: good, text: "約1回にまとまる" }
      verdict: シェーダーが対応していれば、MaterialのEnable GPU Instancingでまとめて描けるようになる
    - short: 命令数を比べる
      cells:
        normal: { lit: 50, order: all, mark: poor, text: "約100回" }
        instanced: { lit: 1, order: all, mark: good, text: "約1回" }
      verdict: ○ 描画命令は約100回から約1回へ。ただし頂点処理そのものは100本分残る
    - short: 行列で渡す
      cells:
        normal: { lit: 50, order: all, text: "約100回" }
        instanced: { lit: 2, order: all, text: "数回(影などで増える)" }
      verdict: 位置・回転・大きさは行列の配列で渡す。影の描画などで命令が増えることもある
    - short: 条件確認
      cells:
        normal: { lit: 50, order: all, text: "約100回" }
        instanced: { lit: 25, order: all, mark: fair, text: "まとまらない分が増える" }
      verdict: Materialが個々に違うとまとまらず、命令数は個別描画に近づく
  summary: 同じMeshとMaterialなら描画命令をまとめられる。効くかどうかは共通化とシェーダー対応などの条件で決まる。
tips:
  - 効いていない場合は、Enable GPU Instancing・共通化・シェーダー対応とSRP Batcherの優先を確かめる
  - 個別の色替えでMaterialを複製すると、まとまりが崩れる点に注意する
  - 命令数が減っても頂点処理は残る。重さの内訳はProfilerで確かめる
---

## 概要

**GPU Instancing**は、同じMeshと同じMaterialを持つ大量のコピーを、少数の描画命令（ドローコール）でまとめて描く仕組み。森の木、草、岩、弾丸のように「同じ見た目が大量にある」場面で効く。

描画命令全般の話は[ドローコールとバッチング](/foundations/unity-draw-calls-batching-basics)を参照。Instancingはその中でも「同一物の大量コピー」に特化した手法。

## 仕組み

- Materialの **Enable GPU Instancing** を有効にすると、条件を満たすRenderer同士がまとめて描かれる。ただしシェーダーがInstancingに対応している必要があり、URP等でSRP Batcherが優先される場合はそちらが使われてInstancingにならないことがある
- 各コピーの位置・回転・大きさは、インスタンスごとの行列データとしてGPUへ渡される
- コードから直接描く場合は `Graphics.DrawMeshInstanced` で行列の配列を渡す。1回の呼び出しで渡せる数は上限（1023）がある
- Materialが個々に違う、Meshが違う、といった場合はまとまらない
- 影の描画は別パスになるため、命令数は完全には1回にならないことがある
- 減るのは主にCPU側の描画命令の発行コスト。頂点やピクセルの処理量そのものはコピー数分残る

具体例として、同じ木を100本置いた森では、個別描画だと約100回の命令になるが、Instancingが効けば数回程度まで減る。木の種類やMaterialを増やすほど、まとまりは細かく分かれていく。

## 実装例(コード)

```csharp
using UnityEngine;

public class TreeField : MonoBehaviour
{
    [SerializeField] private Mesh treeMesh;
    [SerializeField] private Material treeMaterial; // Enable GPU Instancing済み
    [SerializeField] private int count = 100;

    private Matrix4x4[] matrices;

    private void Awake()
    {
        matrices = new Matrix4x4[count];
        for (int i = 0; i < count; i++)
        {
            Vector3 position = new Vector3(i % 10 * 2f, 0f, i / 10 * 2f);
            matrices[i] = Matrix4x4.TRS(
                position, Quaternion.identity, Vector3.one);
        }
    }

    private void Update()
    {
        // GameObjectを作らず、行列の配列だけで100本分を描く
        Graphics.DrawMeshInstanced(treeMesh, 0, treeMaterial, matrices);
    }
}
```

この方式では木1本ごとのGameObjectやColliderは存在しない。当たり判定が要る場合は別途用意する。

## よくある誤解

- **「有効にすれば何でも速くなる」**: 同じMeshとMaterialが大量にある場合に効く。ばらばらの見た目では効果が薄い
- **「描画命令が1回になれば処理も100分の1」**: 頂点処理は100本分残る。減るのは命令発行の負担が中心
- **「個別の色替えと両立する」**: Material複製で色を変えると共通化が崩れる。色替えの方法は別途検討が要る

## まとめ

GPU Instancingは同一物の大量コピーを少ない描画命令で描く仕組み。MeshとMaterialの共通化を保てる場面で、命令発行の負担を大きく減らせる。
