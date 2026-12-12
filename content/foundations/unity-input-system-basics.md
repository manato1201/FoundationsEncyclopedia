---
name: 新Input Systemの基礎
category: ツール別
subcategory: Unity
summary: 複数の入力デバイスをイベント駆動で統一的に扱える、従来のInput Managerを置き換える新しい入力パッケージ。
operationSteps:
  - label: "Input Systemを導入する"
    note: "パッケージを入れ、設定を切り替える"
  - label: "Input Actionsを作る"
    note: "動作(Move・Jumpなど)を、アセットに作る"
  - label: "デバイスにバインドする"
    note: "キーボード・ゲームパッドなどの入力を、動作に結びつける"
  - label: "コードでイベントを受け取る"
    note: "performedなどのコールバックで、入力を処理する"
  - label: "再割り当てに対応する"
    note: "プレイヤーが、キーを変えられるようにする"
visual:
  kind: nodes
  question: キーボードのSpaceとパッドのボタンは、どうやって同じジャンプになる?
  legend:
    - key: done
      label: 入力が届く経路
      tone: green
      mark: ✓
  nodes:
    - id: kb
      label: キーボード
      col: 0
      tag: DEVICE
      tone: cyan
      outputs:
        - Space
        - WASD
    - id: pad
      label: ゲームパッド
      col: 0
      tag: DEVICE
      tone: cyan
      outputs:
        - ボタン
        - 左スティック
    - id: jump
      label: Jumpアクション
      col: 1
      tag: ACTION
      tone: blue
      inputs:
        - Space
        - ボタン
      outputs:
        - performed
    - id: move
      label: Moveアクション
      col: 1
      tag: ACTION
      tone: violet
      inputs:
        - WASD
        - 左スティック
      outputs:
        - 値
    - id: player
      label: Playerスクリプト
      col: 2
      tag: CODE
      tone: pink
      inputs:
        - performed
        - 値
  edges:
    - id: e1
      from: kb.Space
      to: jump.Space
    - id: e2
      from: pad.ボタン
      to: jump.ボタン
    - id: e3
      from: kb.WASD
      to: move.WASD
    - id: e4
      from: pad.左スティック
      to: move.左スティック
    - id: e5
      from: jump.performed
      to: player.performed
    - id: e6
      from: move.値
      to: player.値
  steps:
    - short: 導入する
      show:
        - kb
        - pad
      verdict: パッケージを入れ、プロジェクト設定で使う入力方式を切り替える
    - short: Actionsを作る
      show:
        - jump
        - move
      verdict: Jump・Moveという「動作」をアセットに作る。キー名はまだ出てこない
    - short: バインドする
      connect:
        - e1
        - e2
        - e3
        - e4
      flow:
        - e1
        - e2
      verdict: Spaceとパッドのボタンの両方を、同じJumpアクションへ結びつける
    - short: イベント受信
      show:
        - player
      connect:
        - e5
        - e6
      flow:
        - e2
        - e5
      state:
        jump: done
        player: done
      verdict: ○ どちらを押してもperformedが呼ばれ、同じOnJumpが動く
    - short: 再割り当て
      disconnect:
        - e1
      flow:
        - e2
        - e5
      focus:
        - jump
      verdict: バインディングだけ差し替えれば、プレイヤーがキーを変えられる。コードは無変更
  summary: 動作(アクション)と割り当て(バインディング)を分ける。デバイスが増えても、コードが見るのはアクションだけ。
tips:
  - performedへの購読は、OnDisableで解除まで対にして書くとリークを防げる
  - 両方式で同じ入力を処理していると二重処理になりうるので、設定とコードの両方を確かめる
  - キー名をコードに直書きせず、アクション経由にしておくと再割り当てに対応しやすい
---

## 概要

Unityの新Input Systemは、キーボード・マウス・ゲームパッド・タッチといった多様な入力デバイスを、統一的な「アクション」という抽象概念で扱えるようにするパッケージ。従来の`Input.GetKey`のようなポーリング(毎フレームの状態確認)ベースのAPIに対し、イベント駆動での入力受け取りをサポートする。

## 基礎文法

```csharp
public class PlayerInput : MonoBehaviour
{
    [SerializeField] private InputActionReference jumpAction;

    void OnEnable()
    {
        jumpAction.action.performed += OnJump; // イベント駆動で購読する
        jumpAction.action.Enable();
    }

    void OnJump(InputAction.CallbackContext context)
    {
        // ジャンプ処理
    }

    void OnDisable()
    {
        jumpAction.action.performed -= OnJump;
    }
}
```

## つまずきやすい点

- 「アクション」(ジャンプ、移動等の意味のある単位)と「バインディング」(具体的などのキー・ボタンがそのアクションに対応するか)を分離して設計する仕組みのため、キーボード用の設定とゲームパッド用の設定を1つのアクションに複数バインドできる。この抽象化に慣れるまでは、旧Input Managerの「キー名を直接指定する」感覚とのギャップに戸惑うことがある
- イベント購読(`performed +=`)を`OnDisable`等で解除し忘れると、[C#のイベントとデリゲート](/foundations/csharp-events-and-delegates)で触れたメモリリークと同様の問題を起こしうる
- 新Input Systemと従来のInput Managerは、プロジェクト設定でどちらを使うか(または両方を併用するか)を明示的に切り替える必要がある。両方式で同じ入力を処理するコードが併存すると、意図しない入力の二重処理が起きることがある

## 実装例(コード)

```csharp
// C#スクリプトから直接InputActionを生成する例(アセット不要な簡易版)
var moveAction = new InputAction(binding: "<Gamepad>/leftStick");
moveAction.Enable();
Vector2 move = moveAction.ReadValue<Vector2>();
```
