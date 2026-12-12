---
name: "シーン管理の基礎(Unity)"
category: ツール別
subcategory: "Unity"
summary: "シーンの読み込みと切り替え。非同期や、加算読み込みで、滑らかに遷移する。"
operationSteps:
  - label: "シーンをビルド設定へ追加する"
    note: "読み込むシーンを、ビルドの設定の一覧へ登録する"
  - label: "シーンを読み込む"
    note: "SceneManager.LoadSceneで、名前や番号を指定して読み込む"
  - label: "非同期で読み込む"
    note: "LoadSceneAsyncで、画面を止めずに、裏で読み込む"
  - label: "加算で重ねる"
    note: "LoadSceneMode.Additiveで、いまのシーンを残して、別のシーンを追加する"
  - label: "不要になったシーンを外す"
    note: "UnloadSceneAsyncで、使い終わったシーンを、メモリから外す"
visual:
  items:
    - id: title
      label: Title
    - id: game
      label: Game
    - id: ui
      label: UI
  kind: zones
  legend:
    - key: active
      label: 表示中
      mark: 表
      tone: green
    - key: waiting
      label: 未読み込み
      mark: 待
      tone: gray
  question: 加算読み込みを使うと、いまのシーンはどうなる?
  steps:
    - place:
        game: build
        title: build
        ui: build
      short: ビルド登録
      state:
        game: waiting
        title: waiting
        ui: waiting
      verdict: Title・Game・UI をビルド設定へ登録する。未登録のシーンは名前指定では読み込めない
    - place:
        title: loaded
      short: 読み込み
      state:
        title: active
      verdict: LoadScene で Title を読み込む。通常の読み込みは現在のシーンを置き換える
    - place:
        game: loaded
        title: build
      short: 非同期
      state:
        game: active
        title: waiting
      verdict: LoadSceneAsync で裏で Game を読み込み終えると、Title から置き換わる(読み込み中は Title が表示され続ける)
    - highlight:
        - game
        - ui
      place:
        ui: loaded
      short: 加算
      state:
        ui: active
      verdict: ○ Additive で Game を残したまま UI を重ねられる
    - place:
        ui: build
      short: アンロード
      state:
        ui: waiting
      verdict: UnloadSceneAsync で UI をメモリから外し、Game だけに戻る
  summary: 置き換え・非同期・加算・アンロードを使い分けて、シーンを組み立てる。
  zones:
    - id: build
      label: ビルド設定
      note: 登録済み一覧
    - id: loaded
      label: 読み込み済み
      note: メモリ上
tips:
  - 読み込めないときは、まずビルド設定の一覧にそのシーンが登録されているか確かめる
  - 大きなシーンは LoadSceneAsync で読み、画面が止まる時間を実機で確かめるとよい
  - 加算したシーンは UnloadSceneAsync で外し忘れていないか、読み込み済み一覧で確かめる
---

## 概要

Unityでは、ゲームの画面や面を**シーン**として分ける。**SceneManager**で、シーンを読み込んだり、切り替えたりする。通常の読み込みは、現在のシーンを置き換える。**加算(Additive)**で読み込むと、いまのシーンを残したまま、追加できる。

## 基礎文法

| 方法 | 動き |
| --- | --- |
| LoadScene | 現在のシーンを置き換える(同期) |
| LoadSceneAsync | 裏で読み込む(非同期) |
| Additive | 現在のシーンに追加する |

## つまずきやすい点

- ビルド設定に登録されていないシーンは、SceneManagerで名前/番号指定では読み込めない(読み込み済みAssetBundle内のシーンなど、登録なしで読み込める経路もある)
- 同期の読み込みは、重いと画面が止まる。大きなシーンは、非同期で読み込む
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```csharp
using UnityEngine;
using UnityEngine.SceneManagement;

public class SceneLoader : MonoBehaviour
{
    public void LoadGame()
    {
        SceneManager.LoadSceneAsync("Game");  // 非同期で読み込む
    }
}
```
