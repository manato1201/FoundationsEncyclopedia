---
name: RenderTextureの基礎(Unity)
category: ツール別
subcategory: Unity
summary: RenderTextureは、カメラの描画結果を受け取るテクスチャ。ミニマップや鏡、画面内モニターに使う。
operationSteps:
  - label: RenderTextureを作成する
    note: 解像度と深度バッファの有無を決めて、描画先のテクスチャを用意する
  - label: カメラのTarget Textureに設定する
    note: そのカメラの描画結果が画面ではなくRenderTextureへ入るようになる
  - label: UIやマテリアルに割り当てる
    note: RawImageやマテリアルのテクスチャ欄に設定して表示する
  - label: 解像度と更新頻度を調整する
    note: 大きいほど鮮明だが描画コストが増える。不要なフレームは更新を止める
  - label: 不要になったら解放する
    note: 参照を外し、ReleaseでGPUメモリを返してDestroyまで行う
visual:
  kind: graph
  directed: true
  question: カメラの映像は、どうやってUIのミニマップになる?
  legend:
    - { key: live, label: 描画先として有効, tone: green, mark: 効 }
    - { key: show, label: 画面に表示, tone: blue, mark: 表 }
    - { key: freed, label: 解放済み, tone: gray, mark: 済 }
  nodes:
    - { id: cam, label: カメラ, x: 12, y: 20 }
    - { id: rt, label: RenderTexture, x: 50, y: 20 }
    - { id: ui, label: RawImage, x: 88, y: 20 }
    - { id: screen, label: 画面, x: 88, y: 80 }
    - { id: release, label: 解放, x: 45, y: 80 }
  edges:
    - { from: cam, to: rt }
    - { from: rt, to: ui }
    - { from: ui, to: screen }
    - { from: rt, to: release }
  steps:
    - short: 作成
      nodes: { rt: live }
      notes: { rt: "512×512で作成" }
      focus: [rt]
      verdict: 512x512のRenderTextureを作成する。まだ何も描かれていない空の描画先
    - short: カメラに設定
      nodes: { cam: live }
      edges: { "cam>rt": live }
      notes: { cam: Target Textureに設定 }
      focus: [cam, rt]
      verdict: カメラのTarget Textureに設定すると、描画先が画面からこのテクスチャへ変わる
    - short: UIに割り当て
      nodes: { ui: show }
      edges: { "rt>ui": show }
      notes: { ui: テクスチャとして参照 }
      focus: [ui]
      verdict: カメラが毎フレーム描き込んだ結果を、RawImageがテクスチャとして参照する
    - short: 調整して表示
      nodes: { screen: show }
      edges: { "ui>screen": show }
      notes: { rt: 解像度・更新頻度を調整, screen: ミニマップ表示 }
      focus: [screen]
      verdict: 解像度と更新頻度を調整しながら、画面のミニマップとして表示される
    - short: 解放
      nodes: { rt: freed, release: freed }
      edges: { "rt>release": freed }
      notes: { release: Release・Destroy }
      focus: [release]
      callout: { value: 解放, label: GPUメモリを返す }
      verdict: ○ 不要になったら参照を外し、ReleaseとDestroyで解放する。描画先の寿命管理が要る
  summary: RenderTextureはカメラの描画先をテクスチャ化する仕組み。解像度と更新頻度がコストを決める。
tips:
  - ミニマップが真っ黒なときは、カメラのTarget TextureとUI側の参照の両方を確かめる
  - 解像度を上げるほど描画コストが増えるので、表示サイズに見合った大きさにする
  - 毎フレーム更新が不要な用途では、カメラを止めて必要なときだけ描画する
---

## 概要

**RenderTexture**は、カメラの描画結果を受け取るためのテクスチャ。通常のカメラは画面へ直接描くが、Target TextureにRenderTextureを設定すると、描画結果がテクスチャとして残り、UIやマテリアルに貼って再利用できる。

ミニマップ、鏡やモニター画面、ポータルの向こう側、キャラクター選択画面のプレビューなど、「別の視点の映像を画面内に置く」用途の定番である。

## 仕組み

| 要素 | 意味 |
| --- | --- |
| Target Texture | カメラの描画先。設定すると画面へは直接描かれない |
| 解像度 | テクスチャの大きさ。鮮明さと描画コストの両方を決める |
| 深度バッファ | 前後関係の判定に使う。3Dを描く場合は必要になる |
| Release | GPUメモリの解放。コードで生成した場合はDestroyも対で行う |

## 具体例

ミニマップでは、上空から見下ろす専用カメラを用意し、その映像をRenderTexture経由で画面隅のRawImageに表示する。上の図のように、カメラ→RenderTexture→UI→画面という受け渡しで、メインカメラとは別の視点が画面内に同居する。

## つまずきやすい点(よくある誤解)

- 通常のTexture2Dとは違い、GPU上の描画先である。CPUでピクセルを読むには別途読み戻しのコストがかかる
- カメラを1台増やすことは、シーンをもう一度描くこととほぼ同義で、解像度なりのコストがかかる
- アスペクト比が表示先と合わないと映像が引き伸ばされる
- 解放を忘れるとGPUメモリを占有し続ける。生成と解放を対で書く

## 実装例(コード)

```csharp
using UnityEngine;
using UnityEngine.UI;

public class MinimapView : MonoBehaviour
{
    [SerializeField] Camera minimapCamera;
    [SerializeField] RawImage minimapImage;
    RenderTexture renderTexture;

    void Start()
    {
        renderTexture = new RenderTexture(512, 512, 16); // 解像度と深度
        minimapCamera.targetTexture = renderTexture;
        minimapImage.texture = renderTexture;
    }

    void OnDestroy()
    {
        if (minimapCamera != null) minimapCamera.targetTexture = null;
        if (minimapImage != null) minimapImage.texture = null;
        if (renderTexture != null)
        {
            renderTexture.Release(); // GPUメモリを返す
            Destroy(renderTexture);  // コードで作ったものは破棄まで行う
        }
    }
}
```

## まとめ

RenderTextureは「カメラの描画先をテクスチャにする」仕組み。解像度・更新頻度・解放の3点を管理すれば、ミニマップや鏡を無理なく組み込める。
