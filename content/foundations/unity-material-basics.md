---
name: Materialの基礎
category: ツール別
subcategory: Unity
summary: シェーダーとそのパラメーター(色・テクスチャ等)の組み合わせ。Rendererに割り当てて、面の見た目を決める。
operationSteps:
  - label: Materialアセットを作る
    note: ProjectでCreateからMaterialを作り、使うシェーダーを選ぶ
  - label: 色やテクスチャを設定する
    note: シェーダーが公開するプロパティに値を入れる
  - label: Rendererへ割り当てる
    note: MeshRendererなどのMaterials欄にドラッグする
  - label: 共有か個別かを使い分ける
    note: sharedMaterialは全員共通、materialはそのRenderer専用の複製になる
  - label: 個別変更はPropertyBlockも検討する
    note: 色だけ変えるなら複製を作らずに済む場合がある
visual:
  kind: nodes
  question: 共有Materialの色を変えると、どのオブジェクトが変わる?
  legend:
    - { key: changed, label: 色が変わった, tone: amber, mark: 変 }
    - { key: same, label: 元のまま, tone: gray, mark: 元 }
  nodes:
    - { id: shader, label: Litシェーダー, tag: SHADER, col: 0, row: 0, tone: violet, outputs: [見た目の計算] }
    - { id: mat, label: "EnemyMat(共有)", tag: MATERIAL, col: 1, row: 0, tone: cyan, inputs: [シェーダー], outputs: [色と質感] }
    - { id: copy, label: "複製Material", tag: MATERIAL, col: 1, row: 1, tone: amber, inputs: [シェーダー], outputs: [色と質感] }
    - { id: a, label: 敵AのRenderer, tag: RENDERER, col: 2, row: 0, tone: green, inputs: [Material] }
    - { id: b, label: 敵BのRenderer, tag: RENDERER, col: 2, row: 1, tone: green, inputs: [Material] }
    - { id: c, label: 敵CのRenderer, tag: RENDERER, col: 2, row: 2, tone: green, inputs: [Material] }
  edges:
    - { id: e1, from: "shader.見た目の計算", to: "mat.シェーダー" }
    - { id: e2, from: "shader.見た目の計算", to: "copy.シェーダー" }
    - { id: e3, from: "mat.色と質感", to: "a.Material" }
    - { id: e4, from: "mat.色と質感", to: "b.Material" }
    - { id: e5, from: "copy.色と質感", to: "c.Material" }
  steps:
    - short: Material作成
      show: [shader, mat]
      connect: [e1]
      verdict: Materialはシェーダーを1つ選び、そのプロパティ値を保持するアセット
    - short: 色を設定
      values: { "mat.色と質感": 赤 }
      verdict: 色・テクスチャ・滑らかさなどをInspectorで設定する
    - short: 割り当て
      show: [a, b, c, copy]
      connect: [e2, e3, e4, e5]
      values: { "copy.色と質感": 赤 }
      verdict: 敵A・敵Bは共有Materialを参照。敵Cは複製を持っている
    - short: 共有を変更
      flow: [e3, e4]
      values: { "mat.色と質感": 青 }
      state: { a: changed, b: changed, c: same }
      verdict: ○ 共有Materialを青にすると参照する敵A・敵Bが両方変わり、複製を持つ敵Cは赤のまま
    - short: 個別変更
      flow: [e5]
      values: { "copy.色と質感": 緑 }
      state: { c: changed }
      focus: [copy, c]
      verdict: 個別に変えたいなら複製(material)かMaterialPropertyBlockを使う。複製は破棄の管理も必要
  summary: Materialは参照で共有される。共有を変えれば全員、複製を変えればその1体だけが変わる。
tips:
  - 全員が同時に変わる不具合は、sharedMaterial側を変更していないか確かめる
  - renderer.materialへのアクセス自体が複製を作る。読むだけでも複製される点に注意
  - 色だけの個別変更はMaterialPropertyBlockで複製を避けられる場合がある
---

## 概要

**Material（マテリアル）**は、「どのシェーダーで描くか」と「そのシェーダーに渡す値（色・テクスチャ・滑らかさなど）」の組み合わせを保存したアセット。MeshRendererなどのRendererに割り当てると、その面の見た目が決まる。

役割分担は、形がMesh、描き方の計算がシェーダー、その計算への入力値がMaterial、実際に描くのがRenderer、という関係になる。シェーダーをノードで作る方法は[Shader Graph](/foundations/unity-shader-graph-basics)を参照。

## 仕組み

- Materialはアセットなので、複数のRendererから**同じ1つを参照**できる
- 共有Materialの値を変えると、参照している全オブジェクトの見た目が同時に変わる
- コードで `renderer.material` にアクセスすると、そのRenderer専用の**複製**が自動で作られ、以後はそちらが使われる。複製は不要になったら破棄しないとメモリに残る
- `renderer.sharedMaterial` は複製を作らず、共有アセットそのものを指す
- 色など一部の値だけを個別に変えたい場合は `MaterialPropertyBlock` で、複製を作らずにRenderer単位で上書きできる

具体例として、被弾した敵だけを一瞬赤くしたい場合、共有Materialを赤にすると全員が赤くなる。複製かPropertyBlockで、その敵だけに効かせる必要がある。

## 実装例(コード)

```csharp
using UnityEngine;

public class HitFlash : MonoBehaviour
{
    [SerializeField] private Renderer targetRenderer;
    private MaterialPropertyBlock block;

    private void Awake()
    {
        block = new MaterialPropertyBlock();
    }

    public void FlashRed()
    {
        // 共有Materialは変えず、このRendererだけ色を上書きする
        // "_BaseColor" はURP Lit系シェーダーのプロパティ名
        targetRenderer.GetPropertyBlock(block);
        block.SetColor("_BaseColor", Color.red);
        targetRenderer.SetPropertyBlock(block);
    }

    public void ClearFlash()
    {
        targetRenderer.SetPropertyBlock(null);
    }
}
```

プロパティ名はシェーダーごとに違う。使っているシェーダーのプロパティ名を確認してから書くこと。

## よくある誤解

- **「Materialはオブジェクトごとにコピーされる」**: 既定では参照が共有される。コピーが作られるのは `renderer.material` に触れたとき
- **「色を変えるコードを書いたら1体だけ変わるはず」**: `sharedMaterial` 経由なら全員に効く。どちらを触っているかで結果が変わる
- **「Materialとテクスチャは同じもの」**: テクスチャは画像データ、Materialはそれを含む設定の束。同じテクスチャを色違いのMaterialで使い回せる

## まとめ

Materialはシェーダー＋パラメーターのアセットで、参照によって共有される。全体を変えるのか1体だけ変えるのかを意識し、共有・複製・PropertyBlockを使い分けるのが要点。
