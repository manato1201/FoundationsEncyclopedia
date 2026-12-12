---
name: パッケージング(ビルド)の基礎
category: ツール別
subcategory: UnrealEngine
masteryBadge: done
summary: プロジェクトを実行可能な配布形式に書き出す工程。Unityのビルド設定に相当するUnreal側の工程。
operationSteps:
  - label: プロジェクト設定を確認する
    note: 対象プラットフォーム向けの解像度・品質設定等を事前に確認する
  - label: Package Projectを選択する
    menuPath: Platforms > (対象プラットフォーム) > Package Project
  - label: 出力先フォルダを指定する
  - label: パッケージングの完了を待つ
    note: シェーダーのコンパイルやアセットのクッキング(実行環境向けへの変換)が行われるため、時間がかかることが多い
visual:
  items:
    - id: level
      label: メインレベル
    - id: shader
      label: シェーダー
    - id: old
      label: 未使用テクスチャ(参照が残る)
  kind: zones
  legend:
    - key: used
      label: 使うもの
      mark: 使
      tone: green
    - key: unused
      label: 未使用の参照
      mark: 余
      tone: pink
  question: プロジェクトを書き出すと、未使用アセットはどうなる?
  steps:
    - place:
        level: project
        old: project
        shader: project
      short: 設定確認
      state:
        level: used
        old: unused
        shader: used
      verdict: 対象プラットフォームの解像度と品質設定を先に確かめる
      zoneFocus:
        - project
    - highlight:
        - level
        - shader
        - old
      short: Package選択
      verdict: Platformsから対象を選びPackage Projectを実行する
      zoneFocus:
        - project
    - place:
        level: cook
        old: cook
        shader: cook
      short: 出力先
      verdict: 出力先を決めると変換が始まる。参照が残る未使用テクスチャも対象になる
      zoneFocus:
        - cook
        - output
    - highlight:
        - old
      place:
        level: output
        old: output
        shader: output
      short: 完了待ち
      verdict: △ 参照が残る未使用テクスチャも入り、容量が膨らむ
      zoneFocus:
        - output
  summary: クッキングで変換して配布形式にする。参照が残る未使用アセットは容量に乗り、参照が無ければ入らない。
  zones:
    - id: project
      label: プロジェクト
      note: エディタ上のアセット
    - id: cook
      label: クッキング
      note: 実行環境向けへ変換
    - id: output
      label: 出力フォルダ
      note: 配布形式
tips:
  - 容量が膨らんだらReference Viewerで、未使用アセットへの参照が残っていないか確かめる
  - エディタで動いても配布版で動かない処理は、エディタ専用コードとパスの違いを疑うとよい
  - 時間がかかる工程なので、CIへ入れる前にビルド機とキャッシュの効き方を確かめる
---

## 概要

パッケージングは、Unreal Editor上で作成したプロジェクトを、対象プラットフォーム上で実行可能な配布形式に書き出す工程。[Unityのビルド設定の基礎](/foundations/unity-build-settings-basics)と目的は同じだが、Unreal特有の「クッキング」(アセットを実行環境向けの最適化された形式に事前変換する処理)という工程を経る点が特徴的。

## 操作手順(OperationSteps)

frontmatterの`operationSteps`に記載した4手順が、詳細ページのCSSステップアニメーションと連動して表示されます。

## つまずきやすい点

- クッキングの過程で、実際には使われていないはずのアセットが誤って含まれてしまう(参照が残っている等)ことがあり、パッケージサイズの肥大化につながる。「Reference Viewer」等のツールで、不要な参照が残っていないか確認する作業が重要になる
- 開発中(エディタ上)では問題なく動いていた処理が、パッケージ後のビルドでは動かなくなることがある。多くはエディタ専用のコード(`WITH_EDITOR`マクロで囲まれていない箇所)や、パスの解決方法の違いに起因する
- パッケージングは規模によっては非常に時間がかかる作業であり、[CIパイプラインの基本ステージ](/foundations/ci-pipeline-basics)に組み込んで自動化する場合、ビルドサーバーのスペックやキャッシュ戦略が開発サイクルの速度に直結する

## 実装例(コード)

```bash
# コマンドラインからパッケージングを自動実行する例(CI連携等で使われる)
RunUAT.bat BuildCookRun -project=MyGame.uproject -platform=Win64 -build -cook -package
```
