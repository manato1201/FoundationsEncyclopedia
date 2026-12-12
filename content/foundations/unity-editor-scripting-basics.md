---
name: エディタ拡張の基礎
category: ツール別
subcategory: Unity
masteryBadge: review
summary: Unityエディタ自体の機能をC#でカスタマイズし、独自のツールやインスペクタ表示を作る仕組み。
operationSteps:
  - label: "Editorフォルダにスクリプトを置く"
    note: "エディタ専用のコードは、Editorフォルダに置く"
  - label: "カスタムインスペクターを作る"
    note: "Editorクラスを継承して、表示を変える"
  - label: "メニューを追加する"
    note: "MenuItemで、エディタのメニューに項目を足す"
  - label: "EditorWindowで画面を作る"
    note: "独自のツールのウィンドウを作る"
  - label: "ビルドに含めない"
    note: "エディタ専用のコードは、ビルドから除かれる"
visual:
  kind: zones
  question: エディタ用に書いたコードは、ビルドに入る?
  legend:
    - key: editor
      label: エディタ専用
      tone: violet
      mark: 編
    - key: out
      label: ビルドから除外
      tone: gray
      mark: ×
  zones:
    - id: assets
      label: Assets
      note: 通常のスクリプト置き場
    - id: editor
      label: Editorフォルダ
      note: エディタ専用コード
    - id: build
      label: ビルド
      note: 実機で動くもの
  items:
    - id: tool
      label: MyTool(MenuItem)
    - id: insp
      label: EnemyStatsEditor
    - id: win
      label: 独自ウィンドウ
    - id: game
      label: ゲーム本体のコード
  steps:
    - short: Editorに置く
      place:
        tool: editor
        insp: assets
        win: assets
        game: assets
      state:
        tool: editor
      highlight:
        - tool
      zoneFocus:
        - editor
      verdict: エディタ専用コードはEditorフォルダに置く。ここが分かれ目になる
    - short: インスペクター
      place:
        insp: editor
      state:
        insp: editor
      highlight:
        - insp
      verdict: Editorクラスを継承し、EnemyStatsの表示にリセットボタンを足す
    - short: メニュー追加
      highlight:
        - tool
      zoneFocus:
        - editor
      verdict: '[MenuItem]でToolsメニューに「名前を一括変更」を足し、選択中へ一括処理する'
    - short: 画面を作る
      place:
        win: editor
      state:
        win: editor
      highlight:
        - win
      verdict: EditorWindowで独自ツールの画面を作る。描画はIMGUI(OnGUI)かUI Toolkit(CreateGUI)で書く
    - short: ビルドに含めない
      place:
        game: build
      state:
        tool: out
        insp: out
        win: out
      zoneFocus:
        - build
      verdict: ○ ビルドに入るのはゲーム本体だけ。Editorフォルダの3つは除かれる
  summary: 置き場所が運命を決める。Editorフォルダのコードはエディタでだけ動き、ビルドには入らない。
tips:
  - UnityEditorを使うコードはEditorフォルダに入れないと、ビルド時にコンパイルエラーになる
  - 自作する前に、Unity標準機能や既存ツールで済まないか確かめると車輪の再発明を避けられる
  - 一括処理のツールは、実行前にUndoできるか、対象の件数を表示するか確かめると安全
---

## 概要

Unityのエディタ拡張は、`UnityEditor`名前空間のAPIを使って、エディタ自体の見た目や機能をカスタマイズする仕組み。カスタムインスペクタ、独自のウィンドウ、メニュー項目の追加など、開発チームの作業効率を上げるためのツール作成に使われる。

## 基礎文法

```csharp
using UnityEditor;
using UnityEngine;

// メニューバーに新しい項目を追加する
public class MyTool
{
    [MenuItem("Tools/エントリを一括生成")]
    static void GenerateEntries()
    {
        Debug.Log("処理を実行しました");
    }
}

// カスタムインスペクタの例
[CustomEditor(typeof(EnemyStats))]
public class EnemyStatsEditor : Editor
{
    public override void OnInspectorGUI()
    {
        DrawDefaultInspector();
        if (GUILayout.Button("ステータスをリセット"))
        {
            // ボタンが押された時の処理
        }
    }
}
```

## つまずきやすい点

- エディタ拡張のコードは、`Editor`フォルダという特別な名前のフォルダに配置しないと、ビルド時にゲーム本体のコードとして扱われようとしてコンパイルエラーになる(`UnityEditor`名前空間は実機ビルドには含まれないため)
- エディタ拡張のGUIは、即時モード(IMGUI、`OnGUI`)か、UI Toolkit(`CreateGUI`でVisualElementを構築する方式)で書く。IMGUIは通常のUIプログラミング(状態を持つコンポーネント)とは異なる発想が必要で、複雑なツールを作る際は特に癖を感じやすい
- 大規模なエディタ拡張ツールを自作する前に、Unity標準の機能やアセットストアの既存ツールで解決できないかを確認する価値がある。車輪の再発明にコストをかけすぎないバランス感覚が実務的

## 実装例(コード)

```csharp
// 選択中のオブジェクトに対して一括処理を行うエディタ拡張の例
[MenuItem("Tools/選択オブジェクトの名前を一括変更")]
static void RenameSelected()
{
    foreach (var obj in Selection.gameObjects)
    {
        obj.name = "Renamed_" + obj.name;
    }
}
```
