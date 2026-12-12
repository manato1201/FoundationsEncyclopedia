---
name: "Localizationの基礎(Unity)"
category: ツール別
subcategory: "Unity"
summary: "文字やアセットを、言語ごとのテーブルで管理して、表示する言語を切り替える。"
operationSteps:
  - label: "パッケージを導入する"
    note: "Localizationのパッケージを、プロジェクトへ追加する"
  - label: "使う言語(ロケール)を登録する"
    note: "対応する言語を、ロケールとして追加する"
  - label: "文字列のテーブルを作る"
    note: "キーと、言語ごとの文章を、テーブルへ登録する"
  - label: "UIにキーを結びつける"
    note: "表示する文字を、直接書かず、キーを指定する"
  - label: "言語を切り替えて確認する"
    note: "ロケールを切り替えて、表示が変わることを確かめる"
visual:
  colLabel: ロケール
  cols:
    - 日本語
    - English
    - 한국어
  kind: grid
  legend:
    - key: filled
      label: 登録済み
      mark: 済
      tone: green
    - key: shown
      label: 表示中
      mark: 示
      tone: blue
  question: キーで文章を引くテーブルがあると、言語の切り替えはどうなる?
  rowLabel: キー
  rows:
    - title
    - start
    - quit
  steps:
    - cells: {}
      focus: []
      short: パッケージ
      verdict: Localization パッケージを入れると、テーブルとロケールの仕組みが使えるようになる
    - focus:
        - 0,0
        - 0,1
        - 0,2
      short: ロケール登録
      verdict: 日本語・English・한국어の3ロケールを登録する。まだ文章は空
    - cells:
        0,0: filled
        0,1: filled
        0,2: filled
        1,0: filled
        1,1: filled
        1,2: filled
        2,0: filled
        2,1: filled
        2,2: filled
      short: テーブル作成
      values:
        0,0: 冒険の書
        0,1: Adventure
        0,2: 모험의 책
        1,0: はじめる
        1,1: Start
        1,2: 시작
        2,0: おわる
        2,1: Quit
        2,2: 종료
      verdict: ○ キーごとに3言語分の文章を登録する。文章はコードから切り離される
    - cells:
        1,0: shown
      focus:
        - 1,0
      short: キー結びつけ
      verdict: UI は文章を直接持たず start というキーを指す。表示は日本語列から引かれる
    - cells:
        1,0: filled
        1,1: shown
      focus:
        - 0,1
        - 1,1
        - 2,1
      short: 言語切替
      verdict: ○ ロケールを English に変えると、同じキーのまま表示が Start に切り替わる
  summary: 文章をキーで引くテーブルに寄せると、切り替えはロケールの選択、追加はロケールとテーブルへの登録で済む。
tips:
  - 文章をコードに直書きする前にキーを切り、後から言語を足すときに探し回らなくて済むようにする
  - 訳文は言語で長さが変わるので、最も長い言語でボタンの文字がはみ出さないか確かめる
  - 未翻訳のキーが空欄のまま出ていないか、言語を一通り切り替えて画面ごとに確かめるとよい
---

## 概要

**Localization**は、ゲームの文字や画像を、**言語ごとに切り替える**仕組み。文章を、コードやUIに直接書かず、**キー**で参照して、言語ごとの**テーブル**から、取り出す。

## 基礎文法

| 要素 | 役割 |
| --- | --- |
| ロケール | 言語や地域の設定 |
| 文字列テーブル | キーと、言語ごとの文章の対応表 |
| キー | 文章を指す名前 |

## つまずきやすい点

- 文章をコードに直接書いていると、後から、言語を増やすのが大変になる。最初からキーで管理する
- 言語によって、文章の長さが変わる。UIのレイアウトが崩れないかを確認する
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```csharp
using UnityEngine;
using UnityEngine.Localization.Settings;

public class LanguageSwitch : MonoBehaviour
{
    public void SetLocale(int index)
    {
        LocalizationSettings.SelectedLocale = LocalizationSettings.AvailableLocales.Locales[index];
    }
}
```
