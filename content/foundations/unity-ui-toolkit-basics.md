---
name: UI Toolkitの基礎
category: ツール別
subcategory: Unity
summary: UXMLで構造、USSで見た目を書き、VisualElementの木としてUIを組み立てる仕組み。Canvas方式とは別のUI構築方法。
operationSteps:
  - label: UXMLで構造を書く
    note: LabelやButtonなどの要素を入れ子で配置する
  - label: USSで見た目を付ける
    note: クラスや名前で要素を指定し、色・余白・配置を決める
  - label: UIDocumentでシーンへ出す
    note: UXMLとPanelSettingsを割り当てて表示する
  - label: 名前で要素を取得する
    note: rootVisualElement.Qで対象の要素を探す
  - label: イベントを登録する
    note: ボタンのclickedなどに処理を結び付ける
visual:
  kind: tree
  mode: tree
  question: UXMLの入れ子は、画面の部品の木にどう対応する?
  valueLabel: 役割
  legend:
    - { key: layout, label: 配置の担当, tone: blue, mark: 配 }
    - { key: leaf, label: 表示・操作の部品, tone: green, mark: 部 }
  items:
    - { id: root, label: rootVisualElement, note: 木の根 }
    - { id: panel, label: "VisualElement(panel)", note: 枠の入れ物, parent: root }
    - { id: title, label: "Label(title)", note: 見出し文字, parent: panel }
    - { id: start, label: "Button(start-button)", note: 開始ボタン, parent: panel }
    - { id: quit, label: "Button(quit-button)", note: 終了ボタン, parent: panel }
  steps:
    - short: 構造を書く
      values: { root: 根 }
      state: { root: layout }
      verdict: UXMLに入れ子を書くと、VisualElementの木として読み込まれる
    - short: 見た目を付ける
      values: { panel: 中央寄せの枠 }
      state: { panel: layout }
      verdict: USSのクラス指定で、panelの余白や配置、ボタンの色を決める
    - short: シーンへ出す
      values: { title: "タイトル表示", start: "START", quit: "QUIT" }
      state: { title: leaf, start: leaf, quit: leaf }
      verdict: UIDocumentが木を画面へ描く。CanvasやRectTransformは使わない
    - short: 要素を取得
      focus: [start]
      values: { start: "Qで取得済み" }
      verdict: 名前start-buttonでButtonを探して、コードから触れるようにする
    - short: イベント登録
      focus: [start, quit]
      values: { start: "clicked登録済み", quit: "clicked登録済み" }
      verdict: ○ clickedに処理を結び付けると、押されたときにゲーム開始や終了が動く
  summary: 構造はUXML、見た目はUSS、振る舞いはC#。要素の木を名前で引いて操作する。
tips:
  - 要素が取れないときは、UXMLのnameとコード側の文字列が一致しているか確かめる
  - 見た目の調整はUSS側に寄せ、コードには振る舞いだけを書くと直しやすい
  - Canvas方式と混在させる場合は、描画順と入力の競合を先に確かめる
---

## 概要

**UI Toolkit**は、HTML/CSSに似た書き方でUIを組み立てるUnityの仕組み。構造を**UXML**、見た目を**USS**（Unity Style Sheets）で書き、実行時は **VisualElement** の木として扱う。

従来のCanvas方式（[Canvas UI](/foundations/unity-canvas-ui-basics)）はGameObjectとRectTransformで部品を配置するのに対し、UI Toolkitはテキストファイル中心で、エディタ拡張のUIにも同じ仕組みが使える。

## 仕組み

- **UXML**: `<ui:Label text="..."/>` のように要素を入れ子で書く。`name` 属性がコードから探す手がかりになる
- **USS**: `.panel { ... }` のようにクラスや名前で要素を指定し、色・余白・Flexbox風の配置（`flex-direction` など）を決める
- **UIDocument**: シーン側のコンポーネント。表示するUXMLと、解像度対応などを決めるPanelSettingsを割り当てる
- **rootVisualElement**: 木の根。`Q<Button>("start-button")` のように型と名前で要素を取得する
- **イベント**: Buttonの `clicked` など、要素ごとに用意されたイベントへ処理を登録する

具体例として、タイトル画面なら「枠の中に見出しとボタン2つ」という木を作り、USSで中央寄せと余白を付け、C#ではボタンのクリックだけを受け取る、という分担になる。

## 実装例(コード)

UXML（構造）:

```xml
<ui:UXML xmlns:ui="UnityEngine.UIElements">
    <ui:VisualElement name="panel" class="panel">
        <ui:Label name="title" text="TITLE" />
        <ui:Button name="start-button" text="START" />
        <ui:Button name="quit-button" text="QUIT" />
    </ui:VisualElement>
</ui:UXML>
```

C#（振る舞い）:

```csharp
using UnityEngine;
using UnityEngine.UIElements;

public class TitleScreen : MonoBehaviour
{
    [SerializeField] private UIDocument uiDocument;
    private Button startButton;
    private Button quitButton;

    private void OnEnable()
    {
        VisualElement root = uiDocument.rootVisualElement;
        startButton = root.Q<Button>("start-button");
        quitButton = root.Q<Button>("quit-button");

        if (startButton != null) startButton.clicked += OnStartClicked;
        if (quitButton != null) quitButton.clicked += OnQuitClicked;
    }

    private void OnDisable()
    {
        // 再度有効化されたときに二重登録にならないよう外す
        if (startButton != null) startButton.clicked -= OnStartClicked;
        if (quitButton != null) quitButton.clicked -= OnQuitClicked;
    }

    private void OnStartClicked()
    {
        Debug.Log("ゲーム開始");
    }

    private void OnQuitClicked()
    {
        Application.Quit();
    }
}
```

要素が見つからない場合 `Q` はnullを返すため、名前の綴り違いはここで気付けるよう確認するとよい。

## よくある誤解

- **「Canvasの置き換えで、作り方は同じ」**: 部品はGameObjectではなくVisualElement。配置もRectTransformではなくUSSのレイアウトで決める
- **「USSはCSSと完全に同じ」**: 記法は似ているが、使えるプロパティはUnity側の仕様に限られる
- **「コードから要素を作れない」**: `new Button()` のように生成して木へ追加することもできる

## まとめ

UI Toolkitは構造（UXML）・見た目（USS）・振る舞い（C#）を分けるUI構築方法。要素の木を名前で引いてイベントを結び付けるのが基本形。
