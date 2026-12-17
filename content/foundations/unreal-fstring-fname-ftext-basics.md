---
name: FString・FName・FTextの使い分け
category: ツール別
subcategory: UnrealEngine
summary: Unrealの3つの文字列型は用途が違う。操作するFString、識別子のFName、表示と翻訳のFText。
operationSteps:
  - label: "用途で型を選ぶ"
    note: "文字列操作はFString、名前の識別はFName、画面表示はFText"
  - label: "FNameで識別する"
    note: "ソケット名やタグなど、比較だけする名前はFNameにすると比較が速い"
  - label: "FStringで組み立てる"
    note: "連結・検索・切り取りなど、内容を変える操作はFStringで行う"
  - label: "FTextで表示する"
    note: "プレイヤーに見せる文はFTextにして、翻訳の対象にする"
  - label: "変換は必要な場所だけ"
    note: "型同士の変換はコストがあるため、境界でだけ行う"
visual:
  kind: zones
  question: "「DoorSocket」「セーブ名の編集」「画面の案内文」は、どの型で持つ?"
  legend:
    - { key: ident, label: "識別・比較", tone: violet, mark: "名" }
    - { key: edit, label: "編集・操作", tone: blue, mark: "編" }
    - { key: disp, label: "表示・翻訳", tone: green, mark: "表" }
  zones:
    - { id: fname, label: "FName", note: "識別・比較" }
    - { id: fstring, label: "FString", note: "編集・操作" }
    - { id: ftext, label: "FText", note: "表示・翻訳" }
  items:
    - { id: socket, label: "DoorSocket" }
    - { id: tag, label: "EnemyTag" }
    - { id: save, label: "セーブ名を編集" }
    - { id: joined, label: "連結した文字列" }
    - { id: guide, label: "画面の案内文" }
    - { id: translated, label: "翻訳された文" }
  steps:
    - short: "用途で選ぶ"
      place: { socket: fname, tag: fname, save: fstring, joined: fstring, guide: ftext, translated: ftext }
      state: { socket: ident, tag: ident, save: edit, joined: edit, guide: disp, translated: disp }
      verdict: "同じ「文字列」でも、識別・編集・表示で向く型が違う"
    - short: "FName"
      zoneFocus: [fname]
      highlight: [socket, tag]
      verdict: "FNameは名前テーブルへの参照で、比較が速い。内容は後から変えられない"
    - short: "FString"
      zoneFocus: [fstring]
      highlight: [save, joined]
      verdict: "連結や検索など、内容を変える操作はFStringが担当する"
    - short: "FText"
      zoneFocus: [ftext]
      highlight: [guide, translated]
      verdict: "表示文はFText。翻訳データと結び付き、言語を切り替えて表示できる"
    - short: "変換"
      highlight: [socket, save, guide]
      verdict: "○ 変換は境界でだけ行い、内部では用途に合った型のまま持つ"
  summary: "識別はFName、編集はFString、表示はFText。迷ったら「誰が読む文字列か」で選ぶ。"
tips:
  - 画面に出す文をFStringで持つと翻訳できないため、表示用はFTextか確かめる
  - 生成した文字列を次々にFName化すると名前テーブルに残るため、動的な名前には使わない
  - FText::FromStringは翻訳を通らないため、固定文にはLOCTEXTを使う
---

## 概要

Unrealには文字列型が3つある。**FString**は普通に編集できる文字列、**FName**は名前テーブルに登録された識別子、**FText**は翻訳と結び付いた表示用テキスト。「文字列だから全部FString」とすると、比較が遅くなったり、翻訳できなくなったりする。

## 基礎文法

| 型 | 向く用途 | 例 |
| --- | --- | --- |
| `FName` | 比較だけする識別子(変更不可) | ソケット名、タグ、パラメーター名 |
| `FString` | 連結・検索・整形などの操作 | ファイルパス、ログ、入力の加工 |
| `FText` | プレイヤーに見せる文(翻訳対象) | UIの文言、アイテム説明 |

```cpp
// LOCTEXTを使うファイルでは先に #define LOCTEXT_NAMESPACE "MyGame" が必要
FName SocketName = TEXT("DoorSocket");          // 識別子
FString Path = FString::Printf(TEXT("Save_%d"), SlotIndex); // 組み立て
FText Message = LOCTEXT("DoorLocked", "鍵がかかっている");    // 表示・翻訳対象
```

## つまずきやすい点

- FNameは内容を変更できず、大文字・小文字を区別しない比較をする。「表示用の文章」を入れる型ではない
- よくある誤解は「FTextはFStringの高機能版」だということ。FTextは翻訳データへの参照を持つ表示専用で、文字単位の操作には向かない
- `FText::FromString`で作った文は翻訳を通らない。固定の表示文は`LOCTEXT`/`NSLOCTEXT`で定義する
- FStringからFNameへの変換は名前テーブルへの登録を伴う。同じ名前なら再利用されるが、異なる名前を次々に変換するとテーブルに残り続ける

## 実装例(コード)

```cpp
// 変換は必要な場所でだけ行う
FString NameText = SocketName.ToString();        // FName -> FString
FName FromText = FName(*NameText);               // FString -> FName(登録が起きる)
FText Display = FText::Format(LOCTEXT("HpFormat", "体力 {0}"), Health); // 数値を埋め込む表示
```

## まとめ

識別はFName、編集はFString、表示はFText。型の選択は「その文字列を誰がどう使うか」で決まり、変換は境界で最小限にする。
