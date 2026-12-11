---
name: UMGでUIを作る基礎(Unreal Engine)
category: ツール別
subcategory: UnrealEngine
summary: Widget Blueprintで画面のUIを作り、Create WidgetとAdd to Viewportで表示する。
operationSteps:
  - label: Widget Blueprintを作る
    note: UIの見た目を作るための、専用のBlueprintを作る
  - label: デザイナーで部品を配置する
    note: ボタン・テキスト・画像などの部品を、画面に並べて見た目を整える
  - label: 値や動きを結びつける
    note: ボタンが押されたときの処理や、テキストに表示する値を、グラフで設定する
  - label: Create Widgetで作る
    note: ゲーム中に、Widget Blueprintから、実際のUIのオブジェクトを作る
  - label: Add to Viewportで画面に出す
    note: 作ったUIを、画面に追加して表示する。不要になったら、画面から外す
visual:
  items:
    - hidden: true
      id: hud
      label: HUD(Widget Blueprint)
      note: UIを作るアセット
    - hidden: true
      id: canvas
      label: Canvas
      note: 部品を置く土台
      parent: hud
    - hidden: true
      id: hpbar
      label: 体力ゲージ
      note: 画像・バーの部品
      parent: canvas
    - hidden: true
      id: hptext
      label: 体力テキスト
      note: 数値を出す部品
      parent: canvas
    - hidden: true
      id: button
      label: ボタン
      note: 押せる部品
      parent: canvas
  kind: tree
  legend:
    - key: shown
      label: 画面に表示中
      mark: ✓
      tone: green
    - key: bound
      label: 値・処理を結び付け済み
      mark: 結
      tone: blue
  mode: tree
  question: Widget Blueprintを作っただけでは、なぜ画面に出ない?
  steps:
    - reveal:
        - hud
      short: Widget Blueprint
      verdict: △ UIのアセットを作っただけでは、まだ画面には出ない
    - reveal:
        - canvas
        - hpbar
        - hptext
        - button
      short: 部品を配置
      verdict: デザイナーで体力ゲージ・テキスト・ボタンをCanvasに並べて見た目を整える
    - short: 値と動きを結ぶ
      state:
        button: bound
        hpbar: bound
        hptext: bound
      values:
        button: 押したら処理
        hpbar: 体力 80/100
        hptext: '80'
      verdict: グラフで、表示する値(体力80)とボタンが押されたときの処理を結びつける
    - focus:
        - hud
      short: Create Widget
      verdict: Create Widgetで、設計図から実際のUIオブジェクトを作る
    - short: Add to Viewport
      state:
        button: shown
        canvas: shown
        hpbar: shown
        hptext: shown
        hud: shown
      verdict: ○ Add to Viewportで画面に追加して初めて表示される。不要になったら画面から外す
  summary: Widget Blueprintは設計図。デザイナーで部品を配置し、グラフで値と動きを結び、Create Widgetで作ってAdd to Viewportで画面に出す。
  valueLabel: 表示する値
tips:
  - UIが二重に重なって見えたら、Add to Viewportを何度も呼んでいないか、参照を保持して使い回せているか確かめる
  - 画面が重いときは、毎フレームのバインディングを減らし、値が変わったときにだけ更新する形にするとよい
  - UIが出ないときは、作る(Create Widget)と出す(Add to Viewport)の両方を通っているか順に確かめる
---

## 概要

UMG(Unreal Motion Graphics)は、Unreal Engineで**ゲーム内のUI**(メニュー、体力ゲージ、ボタンなど)を作る仕組み。**Widget Blueprint**というアセットに、見た目(デザイナー)と動き(グラフ)を作る。

## 基礎文法

| 要素                            | 役割                             |
| ------------------------------- | -------------------------------- |
| Widget Blueprint                | UIを作るアセット                 |
| デザイナー                      | 部品を配置して、見た目を作る画面 |
| グラフ                          | ボタンの動作など、処理を作る画面 |
| Create Widget / Add to Viewport | UIを作って、画面に出す           |

## つまずきやすい点

- Widget Blueprintを作っただけでは、画面に出ない。**Create Widget**で作り、**Add to Viewport**で追加して初めて表示される
- 同じUIを何度もAdd to Viewportすると、重なって表示される。すでに表示中かを確認するか、参照を保持して使い回す
- 毎フレームの更新に、バインディングを多用すると、負荷が増える。値が変わったときにだけ更新するほうが、軽く済む

## 実装例(コード)

```cpp
// 体力ゲージなどのUIを作って、画面に追加する(クラス名は例)
UUserWidget* Widget = CreateWidget<UUserWidget>(GetWorld(), HudWidgetClass);
if (Widget)
{
    Widget->AddToViewport();
}
```
