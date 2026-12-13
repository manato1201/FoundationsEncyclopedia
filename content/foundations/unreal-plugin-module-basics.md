---
name: プラグインとモジュールの基礎
category: ツール別
subcategory: UnrealEngine
summary: 機能をプラグインとして切り分け、モジュール単位で依存関係を宣言してビルドする仕組み。
operationSteps:
- label: プラグインを作る
  note: 機能の単位としてフォルダと定義ファイルを用意する
- label: モジュールを分ける
  note: ゲーム用とエディタ用など、役割ごとにモジュールを分ける
- label: 依存を宣言する
  note: 使うモジュールをビルド定義に書き、依存関係を明示する
- label: 有効化して使う
  note: プロジェクトでプラグインを有効にし、機能を使う
- label: 配布範囲を確認する
  note: エディタ用モジュールが製品ビルドに入らないか確かめる
visual:
  kind: tree
  mode: tree
  question: プラグインの中身は、どう分かれている?
  valueLabel: 種類
  items:
  - id: plugin
    label: プラグイン
    tag: 定義ファイル
  - id: runtime
    label: ゲーム用モジュール
    parent: plugin
    tag: モジュール
    hidden: true
  - id: editor
    label: エディタ用モジュール
    parent: plugin
    tag: モジュール
    hidden: true
  - id: dep
    label: 依存先モジュール
    parent: runtime
    tag: 依存先
    hidden: true
  steps:
  - short: プラグイン
    values:
      plugin: 機能の単位
    focus:
    - plugin
    verdict: プラグインは機能の単位。定義ファイルに名前やモジュール構成を書く
  - short: モジュールを分ける
    reveal:
    - runtime
    - editor
    values:
      runtime: Runtime
      editor: Editor
    verdict: ゲームで使う部分と、エディタでだけ使う部分をモジュールで分ける
  - short: 依存を宣言
    reveal:
    - dep
    values:
      dep: ビルド定義に記載
    focus:
    - dep
    verdict: 使うモジュールはビルド定義に宣言する。宣言しないとリンクで失敗する
  - short: 有効化する
    values:
      plugin: 有効
    focus:
    - plugin
    verdict: 有効化されたプラグインの機能が使えるようになる(既定で有効なものもある)
  - short: 配布範囲
    enabled:
      editor: false
    verdict: ○ エディタ用モジュールは製品ビルドに入らない。分け方が配布範囲を決める
  summary: プラグインが機能の単位、モジュールがビルドと依存の単位。エディタ用は製品に入らない。
tips:
- エディタ専用の処理をゲーム用モジュールに書くと製品ビルドで失敗するので、置き場所を分ける
- 依存モジュールを使い始めたら、ビルド定義への宣言漏れがないか先に確かめるとよい
- 他プロジェクトでも使う機能はプラグイン化し、プロジェクト固有のコードと分けると再利用しやすい
---

## 概要

Unrealのコードはモジュールという単位でビルドされ、モジュールをまとめたものがプラグインになる。プラグインの定義ファイル(.uplugin)にモジュール構成を書き、各モジュールのビルド定義(.Build.cs)に依存するモジュールを宣言する。機能の切り分けと、製品ビルドに何が入るかを決める仕組み。

## 仕組み

- モジュールには種類がある。ゲームで使うRuntime、エディタでだけ使うEditorなど
- 依存関係は`.Build.cs`の`PublicDependencyModuleNames`などに宣言する。宣言していないモジュールの機能は使えない
- プラグインは有効化されている場合に使える。既定で有効なものと、プロジェクトで有効化するものがある
- エディタ用モジュールは製品(パッケージ)ビルドには含まれない

## つまずきやすい点

- エディタ専用の機能をRuntimeモジュールから使うと、エディタでは動いても製品ビルドで失敗する
- 依存の宣言漏れはリンクエラーになる。新しいモジュールの機能を使い始めたら宣言を確認する
- 循環した依存はビルドできない。モジュール同士の向きを一方向に保つ設計が要る

## 実装例(コード)

```csharp
// MyPlugin.Build.cs: 依存モジュールを宣言する
public class MyPlugin : ModuleRules
{
    public MyPlugin(ReadOnlyTargetRules Target) : base(Target)
    {
        PublicDependencyModuleNames.AddRange(new string[]
        {
            "Core", "CoreUObject", "Engine"
        });
    }
}
```
