---
name: ビルド設定の基礎
category: ツール別
subcategory: Unity
masteryBadge: done
summary: プロジェクトを実行可能な形式(実機・PC向け等)に書き出すための設定と手順。
operationSteps:
  - label: Build Settingsを開く
    menuPath: File > Build Settings(Unity 6以降はFile > Build Profiles)
  - label: 対象プラットフォームを選択する
    note: PC/Mac、Android、iOS等、書き出し先のプラットフォームを選ぶ
  - label: ビルドに含めるシーンを指定する
    note: Scenes In Buildリスト(Unity 6以降はScene List)へシーンを追加し、チェックを有効にして並び替えする
  - label: Buildを実行する
    note: 出力先フォルダを指定し、実行可能な形式(exe、apk等)へ書き出す
visual:
  kind: zones
  question: エディタで開けるシーンは、ビルド後にも開ける?
  legend:
    - key: inbuild
      label: ビルドに含まれる
      tone: green
      mark: ✓
    - key: missing
      label: 入れ忘れ(開けない)
      tone: pink
      mark: ×
  zones:
    - id: proj
      label: プロジェクト
      note: エディタで開ける全シーン
    - id: list
      label: Scenes In Build
      note: 含めるシーンのリスト(Unity 6以降はScene List)
    - id: out
      label: 実行ファイル
      note: exe / apk
  items:
    - id: title
      label: Titleシーン
    - id: game
      label: Gameシーン
    - id: result
      label: Resultシーン
  steps:
    - short: 設定を開く
      place:
        title: proj
        game: proj
        result: proj
      zoneFocus:
        - proj
      verdict: File > Build Settings(Unity 6以降はBuild Profiles)を開く。シーンは3つともプロジェクトにある
    - short: 対象を選ぶ
      zoneFocus:
        - out
      verdict: 書き出し先にWindowsを選ぶ。切り替えではアセットの再インポートが走ることがある
    - short: シーンを指定
      place:
        title: list
        game: list
      state:
        title: inbuild
        game: inbuild
      highlight:
        - title
        - game
      zoneFocus:
        - list
      verdict: TitleとGameをリストへ入れてチェックを有効にする。Resultは入れ忘れた
    - short: Build実行
      place:
        title: out
        game: out
      state:
        result: missing
      highlight:
        - result
      zoneFocus:
        - out
      verdict: × exeにはTitleとGameだけ。リスト外のResultはPlayモードでもビルド後でもLoadSceneで開けない
  summary: ビルドに入るのはScenes In Buildのリストでチェックが有効なシーンだけ。エディタでシーンアセットを開けることと、LoadSceneで開けることは別で、リスト外はPlayモードでもビルド後でも開けない。
tips:
  - シーンがLoadSceneで開けないときは、Scenes In Buildへの入れ忘れやチェック外れを最初に確かめる
  - プラットフォーム切り替えは再インポートで時間がかかるので、対象を絞って作業するとよい
  - 配信用ビルドでは、Development Buildが外れているか出荷前に確かめる
---

## 概要

Unityのビルド設定は、エディタ上で作成したプロジェクトを、実際に対象デバイス上で動作する実行可能な形式(Windows向けexe、Android向けapk等)へ書き出すための設定。プラットフォームごとに異なる最適化オプションや、ビルドに含めるシーンの範囲を指定する。

## 操作手順(OperationSteps)

frontmatterの`operationSteps`に記載した4手順が、詳細ページのCSSステップアニメーションと連動して表示されます。

## つまずきやすい点

- 「Scenes In Build」リストに追加し忘れた(またはチェックが外れた)シーンは、`SceneManager.LoadScene`で読み込もうとしても、エディタのPlayモードでもビルド後でも見つからずエラーになる。エディタでシーンアセット自体を開けることとは別で、LoadSceneできるのはリストで有効なシーンだけ
- プラットフォームを切り替える(Switch Platform)際、対象プラットフォーム向けのアセットの再インポートが走ることがあり、プロジェクトの規模によっては非常に時間がかかる。頻繁な切り替えは開発効率に影響するため、可能な限り対象プラットフォームを絞って作業するのが実務的
- 開発用ビルド(Development Build)と本番用ビルドでは、デバッグ機能(プロファイラの接続等)の有無が異なる。デバッグ機能を有効にしたまま配信用のビルドを作ってしまうと、パフォーマンスやセキュリティの面で望ましくない

## 実装例(コード)

```csharp
// スクリプトからビルドを自動実行する例(CI連携等で使われる)
using UnityEditor;

BuildPipeline.BuildPlayer(scenes, "Builds/MyGame.exe", BuildTarget.StandaloneWindows64, BuildOptions.None);
```
