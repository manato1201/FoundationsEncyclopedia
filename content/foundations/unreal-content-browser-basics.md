---
name: "コンテンツブラウザの基礎(Unreal Engine)"
category: ツール別
subcategory: "UnrealEngine"
summary: "プロジェクトのアセット(メッシュ・マテリアル・Blueprintなど)を管理する窓。フォルダ整理や名前変更は、必ずここで行う。"
claim: "アセットの移動・名前変更は、エクスプローラーではなく、コンテンツブラウザで行う。"
operationSteps:
  - label: "コンテンツブラウザを開く"
    note: "Content Drawer ボタンや、Window メニューから開く。プロジェクトの Content フォルダの中身が見える"
  - label: "ファイルをインポートする"
    note: "FBX や画像を、ドラッグ&ドロップか Import ボタンで取り込み、アセット(.uasset)に変換する"
  - label: "アセットを作る"
    note: "右クリックの作成メニューから、マテリアルや Blueprint などを新規に作る"
  - label: "フォルダで整理する"
    note: "種類や用途でフォルダを分け、アセットはブラウザ上でドラッグして移す"
  - label: "検索とフィルターで探す"
    note: "名前の検索や、種類のフィルターで、目的のアセットを絞り込む"
quiz:
  - question: "アセットのフォルダ移動や名前変更をするとき、安全なのはどれか"
    choices:
      - "OSのエクスプローラーでファイルを動かす"
      - "エディターを閉じてからファイルを削除する"
      - "コンテンツブラウザ上で行う"
    answer: 2
    explanation: "ほかのアセットからの参照を、エディターが管理しているため。エクスプローラーでの変更は、参照が壊れる原因になる。"
visual:
  arrows: false
  items:
    - id: fbx
      label: Chair.fbx
    - id: mesh
      label: SM_Chair
    - id: mat
      label: M_Wood
    - id: bp
      label: BP_Chair
  kind: zones
  legend:
    - key: ok
      label: 参照が保たれる
      mark: ○
      tone: green
    - key: broken
      label: 参照が壊れる
      mark: ×
      tone: pink
  question: アセットを移すとき、どこで操作すると参照が壊れない?
  steps:
    - place:
        fbx: outside
      short: ブラウザを開く
      verdict: Contentフォルダの中身が一覧で見える。Chair.fbxはまだプロジェクト外にある
    - highlight:
        - mesh
      place:
        mesh: content
      short: インポート
      verdict: Chair.fbxをインポートするとSM_Chair(.uasset)になってContentに入る。元FBXは外に残る
    - highlight:
        - mat
        - bp
      place:
        bp: content
        mat: content
      short: アセットを作る
      state:
        bp: ok
        mat: ok
      verdict: 右クリックの作成メニューからマテリアルやBlueprintを作る
    - place:
        bp: folders
        mat: folders
        mesh: folders
      short: フォルダで整理
      state:
        mesh: ok
      verdict: ブラウザ上でドラッグして移すと、参照を保ったまま整理できる
      zoneFocus:
        - folders
    - highlight:
        - mesh
      place:
        mat: explorer
      short: 検索で探す
      state:
        mat: broken
      verdict: ○ 名前検索でSM_Chairを絞り込める。× エクスプローラーで動かしたM_Woodは参照が壊れる
  summary: 移動・名前変更はコンテンツブラウザで。エクスプローラーで動かすと参照が壊れる。
  zones:
    - id: outside
      label: プロジェクト外
      note: FBX・画像の元ファイル
    - id: content
      label: Contentフォルダ
      note: .uassetとして保存
    - id: folders
      label: 整理したフォルダ
      note: 種類・用途ごと
    - id: explorer
      label: OSのエクスプローラー
      note: 参照を管理していない
tips:
  - 移動のあとに残ったリダイレクターは、Fix Up Redirectorsで整理しておくとよい
  - 削除する前にReference Viewerで、何から使われているか確かめてから判断する
  - SM_のような接頭辞の規則をチームで決めておくと、検索で探しやすくなる
---

## 概要

Unreal Engineでは、モデル・テクスチャ・マテリアル・Blueprint・レベルなど、ゲームに使うものを**アセット**と呼び、プロジェクトの`Content`フォルダの下に、専用形式(`.uasset`)のファイルとして保存する。それを一覧し、整理し、作成する窓が**コンテンツブラウザ**で、日常の作業の入口になる。

## 基礎文法

| 操作 | やり方 |
| --- | --- |
| 取り込み | ドラッグ&ドロップ、または Import(FBX・画像・音声など) |
| 新規作成 | 右クリック > 作成するアセットの種類を選ぶ |
| 移動・名前変更 | ブラウザ上でドラッグ / F2 |
| 参照の確認 | アセットを右クリック > Reference Viewer(何から使われているかを見る) |
| 検索 | 検索欄に名前、フィルターで種類を絞る |

- 取り込んだ元ファイル(FBXなど)は、ゲーム内ではアセットに変換されたものが使われる
- 別のプロジェクトへ持ち出すときは、アセットを右クリックして Migrate を使うと、依存するアセットもまとめて渡せる

## つまずきやすい点

- OSのエクスプローラーでアセットのファイルを動かしたり名前を変えたりすると、参照が壊れる。必ずコンテンツブラウザで操作する
- 移動のあとに、古い場所へ「リダイレクター」が残ることがある。Content Browser でフォルダを右クリックし、Fix Up Redirectors を実行して整理する
- 削除しようとしたとき、ほかから使われているアセットは、警告が出る。何から使われているかを確かめてから、判断する
- 名前の付け方(例: `SM_`で始まるスタティックメッシュなど)にチームの規則を決めておくと、検索しやすい。公式が決めた規則ではなく、慣習

## 実装例(コード)

```python
import unreal

# Python(エディタースクリプト)でアセットの一覧を調べる
paths = unreal.EditorAssetLibrary.list_assets("/Game", recursive=True, include_folder=False)
for path in paths[:10]:
    print(path)
```
