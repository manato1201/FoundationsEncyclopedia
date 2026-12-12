---
name: "Unityプロジェクトのバージョン管理の基礎(.gitignoreと.meta)"
category: ツール別
subcategory: "Unity"
summary: "Gitで管理するもの・しないものを分ける。.metaファイルは必ず含める。"
operationSteps:
  - label: "管理しないものを決める"
    note: "Library・Temp・Logsなど、再生成できるフォルダを、管理の対象から外す"
  - label: ".gitignoreを用意する"
    note: "Unity向けの.gitignoreを用意して、リポジトリに置く"
  - label: ".metaファイルを含める"
    note: "アセットの識別子を持つ.metaは、必ずコミットに含める"
  - label: "テキストでの保存を設定する"
    note: "シーンやPrefabが、テキスト形式で保存されるようにして、差分を見やすくする"
  - label: "チームで同じ設定にそろえる"
    note: "Meta ファイルの扱いなどの設定を、全員で同じにする"
visual:
  kind: zones
  question: プロジェクトのフォルダは、どれをコミットしてどれを外す?
  legend:
    - key: keep
      label: コミットする
      tone: green
      mark: ✓
    - key: ignore
      label: 除外する
      tone: gray
      mark: ×
    - key: meta
      label: 識別子を持つ
      tone: amber
      mark: ID
  zones:
    - id: proj
      label: プロジェクト
      note: 手元のフォルダ
    - id: repo
      label: リポジトリ
      note: コミットされる
    - id: ignored
      label: 除外(.gitignore)
      note: 再生成できるもの
  items:
    - id: assets
      label: Assets
    - id: settings
      label: ProjectSettings
    - id: packages
      label: Packages
    - id: library
      label: Library
    - id: temp
      label: Temp / Logs
    - id: meta
      label: .metaファイル
  steps:
    - short: 管理しないもの
      place:
        assets: proj
        settings: proj
        packages: proj
        library: proj
        temp: proj
        meta: proj
      zoneFocus:
        - proj
      verdict: Library・Temp・Logsは再生成できる。管理の対象から外す候補
    - short: .gitignore用意
      place:
        library: ignored
        temp: ignored
      state:
        library: ignore
        temp: ignore
      highlight:
        - library
        - temp
      zoneFocus:
        - ignored
      verdict: Unity向け.gitignoreでLibrary・Temp・Logs・Objを除外する
    - short: .metaを含める
      place:
        assets: repo
        settings: repo
        packages: repo
        meta: repo
      state:
        assets: keep
        settings: keep
        packages: keep
        meta: meta
      highlight:
        - meta
      zoneFocus:
        - repo
      verdict: ○ Assets・Packages・ProjectSettingsと.metaを含める。.metaを忘れると他人の環境で参照が切れる
    - short: テキスト保存
      highlight:
        - assets
      verdict: シーンやPrefabをテキスト形式で保存すると、差分が読めて競合も直しやすい
    - short: 設定をそろえる
      zoneFocus:
        - repo
        - ignored
      verdict: Metaファイルの扱いなどの設定をチーム全員で同じにし、差分の出方をそろえる
  summary: 再生成できるものは除外し、Assets・Packages・ProjectSettingsと識別子を持つ.metaは必ず含める。
tips:
  - 新規アセットを追加したら、対応する.metaも一緒にコミットされているか確かめる
  - 大きな動画・音声・モデルが多い場合は、Git LFSの利用を検討するとよい
  - クローン直後に参照が切れていたら、.metaの欠落とUnityの版の違いを疑って確かめる
---

## 概要

Unityのプロジェクトをgitで管理するときは、**再生成できるもの**(Library・Tempなど)を**除外**し、**.metaファイルは含める**。.metaには、アセットの識別子が入っていて、なくなると、参照が切れる。

## 基礎文法

| 管理の対象 | 扱い |
| --- | --- |
| Assets / Packages / ProjectSettings | 含める |
| Library / Temp / Logs / Obj | 除外する(再生成できる) |
| .meta | 含める(アセットの識別子) |

## つまずきやすい点

- .metaを含め忘れると、別の人の環境で、参照が切れる
- 大きなバイナリ(動画・音声・モデルなど)が多い場合は、Git LFSなどの利用を検討する
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```text
# .gitignore の例(抜粋)
[Ll]ibrary/
[Tt]emp/
[Ll]ogs/
[Oo]bj/
# .meta はコミットする(除外しない)
```
