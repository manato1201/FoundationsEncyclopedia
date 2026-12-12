---
name: Assembly Definitionの基礎(Unity)
category: ツール別
subcategory: Unity
summary: スクリプトをまとまりごとに分けて、変更したときに再コンパイルされる範囲を小さくする。
operationSteps:
  - label: スクリプトのまとまりを決める
    note: 機能やモジュールごとに、フォルダを分けて整理する
  - label: Assembly Definitionを作る
    note: フォルダの中に、Assembly Definition(.asmdef)のアセットを作る
  - label: 依存関係を設定する
    note: そのまとまりが使う、ほかのまとまりを、参照として指定する
  - label: 変更したまとまりと依存先だけが再コンパイルされる
    note: 変更したまとまりと、それに依存するものだけが再コンパイルされる。待ち時間が短くなる
  - label: 循環する参照を避ける
    note: AがBを、BがAを参照するような循環は設定できない。依存の向きを整理する
visual:
  kind: graph
  directed: true
  question: Gameplayのスクリプトを1行直したら、どこまで再コンパイルされる?
  legend:
    - key: asm
      label: アセンブリ
      tone: blue
      mark: 塊
    - key: ref
      label: 参照(使う向き)
      tone: amber
      mark: →
    - key: recomp
      label: 再コンパイル
      tone: pink
      mark: 再
    - key: bad
      label: 循環(設定不可)
      tone: gray
      mark: ×
  nodes:
    - id: core
      label: Core
      x: 15
      'y': 50
    - id: game
      label: Gameplay
      x: 50
      'y': 20
    - id: ui
      label: UI
      x: 85
      'y': 50
    - id: editor
      label: Editor専用
      x: 50
      'y': 85
  edges:
    - from: game
      to: core
      hidden: true
    - from: ui
      to: core
      hidden: true
    - from: ui
      to: game
      hidden: true
    - from: editor
      to: game
      hidden: true
    - from: core
      to: game
      hidden: true
  steps:
    - short: まとまりを決める
      nodes:
        core: asm
        game: asm
        ui: asm
        editor: asm
      verdict: 機能ごとにフォルダを分け、Core・Gameplay・UI・Editor専用の4つにする
    - short: .asmdefを作る
      focus:
        - core
        - game
        - ui
        - editor
      verdict: 各フォルダに.asmdefを置くと、そのフォルダ以下(別の.asmdefがある配下を除く)が1つのアセンブリになる
    - short: 依存を設定
      edges:
        game>core: ref
        ui>core: ref
        ui>game: ref
        editor>game: ref
      verdict: GameplayはCoreを、UIはCoreとGameplayを参照する。参照がないと型が見つからない
    - short: 変更した分だけ
      nodes:
        game: recomp
        ui: recomp
        editor: recomp
      focus:
        - game
        - ui
        - editor
      verdict: ○ Gameplayを直すと、Gameplayとそれに依存するUI・Editorだけ再コンパイル。Coreは待たない
    - short: 循環を避ける
      edges:
        core>game: bad
      focus:
        - core
        - game
      verdict: × CoreがGameplayも参照する循環は設定できない。共通部分をCore側へ寄せる
  summary: 参照の向きが再コンパイルの範囲を決める。変更した塊と、それに依存する塊だけが作り直される。
tips:
  - 型が見つからないエラーが出たら、まず相手のアセンブリへの参照が設定されているか確かめる
  - 循環参照になったら、両方が使う共通部分を下位のアセンブリに切り出すとよい
  - 細かく分けすぎると管理が重くなるので、コンパイル待ちが問題になってから導入するとよい
---

## 概要

Unityでは、何も設定しないと、プロジェクトのスクリプトがまとめてコンパイルされる。**Assembly Definition**(`.asmdef`)を使うと、スクリプトを**アセンブリ**というまとまりに分けられる。変更したときに再コンパイルされる範囲が小さくなり、待ち時間を減らせる。

## 基礎文法

| 要素             | 役割                                                |
| ---------------- | --------------------------------------------------- |
| `.asmdef`        | そのフォルダ以下(別の.asmdefがある配下を除く)のスクリプトを、1つのまとまりにする |
| 参照(References) | そのまとまりが使う、ほかのまとまり                  |
| Editor専用の指定 | エディタ専用のスクリプトを、ビルドから分ける        |

## つまずきやすい点

- 別のアセンブリのクラスを使うには、参照の設定が要る。設定がないと、「型が見つからない」というエラーになる
- 参照は一方向にする。循環するとコンパイルできないので、共通の部分を、別のアセンブリに分ける
- まとまりを細かく分けすぎると、管理が大変になる。再コンパイルの待ち時間が問題になってから、導入しても遅くない

## 実装例(コード)

```json
{
  "name": "MyGame.Gameplay",
  "references": ["MyGame.Core"],
  "includePlatforms": []
}
```
