---
name: "SaveGameの基礎"
category: ツール別
subcategory: "UnrealEngine"
summary: "プレイの進行や設定を、SaveGameのオブジェクトとして、ファイルに保存する。"
operationSteps:
  - label: "保存する情報を決める"
    note: "進行状況・所持品・設定など、保存したい情報を決める"
  - label: "SaveGameクラスを作る"
    note: "保存する変数を持つ、SaveGameのクラスを作る"
  - label: "保存用のオブジェクトを作る"
    note: "Create Save Game Objectで、オブジェクトを作り、値を入れる"
  - label: "スロットに保存する"
    note: "Save Game to Slotで、名前を付けたスロットへ保存する"
  - label: "読み込んで復元する"
    note: "Load Game from Slotで読み込み、値をゲームへ反映する"
visual:
  items:
    - id: level
      label: Level=3
    - id: item
      label: 所持品
    - id: setting
      label: 音量設定
  kind: zones
  legend:
    - key: data
      label: 保存する値
      mark: 値
      tone: amber
    - key: saved
      label: 保存済み
      mark: 済
      tone: green
  question: レベル3の進行をSlot1へ保存すると、再開時はどうなる?
  steps:
    - place:
        item: game
        level: game
        setting: game
      short: 決める
      state:
        item: data
        level: data
        setting: data
      verdict: Level3・所持品・音量設定を保存対象に決める
      zoneFocus:
        - game
    - highlight:
        - level
        - item
        - setting
      short: クラス
      verdict: 3つの変数を持つSaveGameクラスを作る
      zoneFocus:
        - object
    - place:
        item: object
        level: object
        setting: object
      short: オブジェクト
      verdict: Create Save Game Objectで器を作り値を入れる
      zoneFocus:
        - object
    - place:
        item: slot
        level: slot
        setting: slot
      short: スロット保存
      state:
        item: saved
        level: saved
        setting: saved
      verdict: ○ Save Game to SlotでSlot1へ保存した
      zoneFocus:
        - slot
    - highlight:
        - level
      place:
        item: game
        level: game
        setting: game
      short: 復元
      verdict: ○ Load Game from SlotでLevel3の状態へ戻る
      zoneFocus:
        - game
  summary: 値をSaveGameオブジェクトへ集め、名前付きスロットへ保存し、読み込んでゲームへ反映する。
  zones:
    - id: game
      label: ゲーム内
      note: 現在の進行
    - id: object
      label: SaveGameオブジェクト
      note: 変数を入れる器
    - id: slot
      label: Slot1ファイル
      note: 名前付きスロット
tips:
  - 保存クラスの内容を変える前に、古いセーブが読めなくなる場合の版管理を考えるとよい
  - 読み込む前にスロットの有無を確かめ、無い場合の初期値を用意しておく
  - 保存直後に読み直して、Levelや所持品が同じ値へ戻るか確かめる
---

## 概要

**SaveGame**は、ゲームの**進行状況や設定を保存**する仕組み。保存する変数を持つクラスを作り、**スロット**という名前を付けて、ファイルへ保存・読み込みする。

## 基礎文法

| 操作 | 役割 |
| --- | --- |
| Create Save Game Object | 保存用のオブジェクトを作る |
| Save Game to Slot | スロットへ保存する |
| Load Game from Slot | スロットから読み込む |

## つまずきやすい点

- 保存するクラスの内容を変えると、古いセーブデータが読めなくなる場合がある。バージョンの管理を考える
- 保存の前に、スロットが存在するかを確認する。存在しない場合の、初期値も用意する
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```cpp
UMySaveGame* Save = Cast<UMySaveGame>(UGameplayStatics::CreateSaveGameObject(UMySaveGame::StaticClass()));
Save->Level = 3;
UGameplayStatics::SaveGameToSlot(Save, TEXT("Slot1"), 0);
```
