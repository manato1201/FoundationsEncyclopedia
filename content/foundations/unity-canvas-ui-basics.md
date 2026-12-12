---
name: UGUIのCanvas基礎
category: ツール別
subcategory: Unity
summary: UnityのUI要素を配置・描画するための土台となるコンポーネント。3種類の描画モードを持つ。
operationSteps:
  - label: "Canvasを作る"
    note: "UIを置く、土台のCanvasを作る"
  - label: "描画モードを選ぶ"
    note: "Screen Space Overlay・Camera・World Spaceから選ぶ"
  - label: "UI要素を配置する"
    note: "Canvasの下に、ボタンやテキストを置く"
  - label: "Canvas ScalerをScale With Screen Sizeにする"
    note: "基準解像度(Reference Resolution)を設定し、画面サイズが変わっても大きさをそろえる"
  - label: "EventSystemで入力を受け取る"
    note: "クリックなどが、UIへ届くようにする"
visual:
  kind: compare
  question: HPバーは、画面に貼るか、頭上に置くかで何が変わる?
  columns:
    - id: overlay
      label: Overlay
      tag: SCREEN SPACE
      tone: blue
      units:
        count: 6
        cols: 3
        label: 画面(上=最前面)
    - id: camera
      label: Camera
      tag: SCREEN SPACE
      tone: cyan
      units:
        count: 6
        cols: 3
        label: 画面(カメラからの距離)
    - id: world
      label: World Space
      tag: 3D空間
      tone: amber
      units:
        count: 6
        cols: 3
        label: 3D空間の中
  steps:
    - short: Canvasを作る
      cells:
        overlay:
          lit: 6
          order: all
          text: UIの土台はCanvas
        camera:
          lit: 6
          order: all
          text: UIの土台はCanvas
        world:
          lit: 6
          order: all
          text: UIの土台はCanvas
      verdict: ボタンもテキストも、必ずどれかのCanvasの子として置く
    - short: モードを選ぶ
      cells:
        overlay:
          lit: 3
          order: row
          text: 常に画面の最前面
          note: HUD向き
        camera:
          lit: 4
          order: row
          text: カメラからの距離で描画
          note: 3Dと組み合わせやすい
        world:
          lit: 2
          order: diagonal
          text: 3D空間内の1オブジェクト
          note: 頭上のHPバー向き
      verdict: 描画モードは3つ。HPバーを頭上に出すならWorld Space
    - short: 要素を配置
      cells:
        overlay:
          lit: 3
          order: row
          mark: good
          text: スコアやメニューを置く
        camera:
          lit: 4
          order: row
          mark: fair
          text: 演出と重ねて置く
        world:
          lit: 2
          order: diagonal
          mark: good
          text: 敵の頭上にHPバーを置く
      verdict: ○ 用途で置き場所が決まる。最前面に出したいポップアップは専用Canvasに分ける
    - short: Scalerで対応
      cells:
        overlay:
          lit: 3
          order: row
          text: 画面サイズで大きさをそろえる
        camera:
          lit: 4
          order: row
          text: 画面サイズで大きさをそろえる
        world:
          lit: 2
          order: diagonal
          text: 空間の大きさのまま
          note: 近づくと大きく見える
      verdict: △ Canvas ScalerをScale With Screen Sizeにして基準解像度を設定しないと、端末の画面サイズでレイアウトが崩れる
    - short: 入力を受け取る
      cells:
        overlay:
          lit: 3
          order: row
          mark: good
          text: クリックが届く
        camera:
          lit: 4
          order: row
          mark: good
          text: クリックが届く
        world:
          lit: 2
          order: diagonal
          mark: good
          text: クリックが届く
      verdict: ○ どのモードでも、EventSystemがあって初めてクリックがUIへ届く
  summary:
    columns:
      - Overlay
      - Camera
      - World Space
    rows:
      - label: 描画
        cells:
          - 常に最前面
          - カメラからの距離
          - 3D空間の中
      - label: 向く用途
        cells:
          - HUD・メニュー
          - 3D演出との合成
          - 頭上のHPバー
    note: 頻繁に変わるUIは別Canvasに分けると、再構築の巻き込みを抑えられる。
tips:
  - ポップアップは専用Canvasに分けてSort Orderを上げると、重なり順で悩まなくなる
  - 毎フレーム変わるHPバーなどは、静的なメニューとCanvasを分けて再構築の巻き込みを防ぐとよい
  - 実機で崩れる前に、Canvas Scalerの設定を複数の画面サイズで確かめる
---

## 概要

Canvasは、UnityのUGUI(標準UIシステム)における全てのUI要素(ボタン、テキスト等)の描画の土台となるコンポーネント。全てのUI要素はいずれかのCanvasの子として配置され、Canvasの「Render Mode」設定によって、画面上でどのように描画されるかが決まる。

## 基礎文法

Canvasの3つのRender Mode:

- **Screen Space - Overlay**: 常に画面の最前面に描画される。カメラの影響を受けない、HUD等に最適
- **Screen Space - Camera**: 特定のカメラからの距離に応じて描画される、3D空間内の要素と組み合わせやすい
- **World Space**: 3D空間内の1つのオブジェクトとして扱われる。頭上のHPバーのような、ワールド内に存在するUIに使う

## つまずきやすい点

- 1つのシーンに複数のCanvasを配置し、描画順序(Sort Order)を管理しないと、意図した重なり順でUIが表示されないことがある。特にポップアップやダイアログのような「常に最前面に出したいUI」は、専用のCanvasを分けて管理するのが一般的
- CanvasはUI要素が変更されるたびに再描画のための再構築(バッチの再計算)が発生する。動的に頻繁に変化するUI要素を、静的な要素と同じCanvasにまとめてしまうと、無関係な要素まで巻き込んで再構築が走り、パフォーマンスに影響することがある
- Canvas Scaler(解像度に応じたUIのスケーリング設定)を適切に設定していないと、異なる画面サイズ・アスペクト比の端末でUIのレイアウトが崩れることがある。モバイル向け開発では特に重要な設定になる

## 実装例(コード)

```csharp
// 動的に変化するUIだけを別Canvasに分離してパフォーマンスへの影響を抑える設計例
[SerializeField] private Canvas staticCanvas; // メニュー等、あまり変化しない
[SerializeField] private Canvas dynamicCanvas; // HPバー等、頻繁に更新される
```
