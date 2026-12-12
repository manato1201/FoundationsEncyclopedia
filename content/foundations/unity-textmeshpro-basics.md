---
name: "TextMeshProの基礎(Unity)"
category: ツール別
subcategory: "Unity"
summary: "TextMeshProは、鮮明で表現力の高いテキストを表示する。フォントアセットを作って使う。"
operationSteps:
  - label: "TextMeshProを導入する"
    note: "UIでのテキストの表示に、TextMeshProを使う"
  - label: "フォントアセットを作る"
    note: "使いたいフォントから、専用のフォントアセットを作る"
  - label: "テキストを配置する"
    note: "UIにTextMeshProのテキストを置き、文字を入力する"
  - label: "見た目を整える"
    note: "大きさ・色・縁取り・揃えなどを設定する"
  - label: "スクリプトから値を変える"
    note: "TMP_Textのtextプロパティで、表示する文字を変更する"
visual:
  colLabel: 文字の画像データ
  cols:
    - '1'
    - '2'
    - '3'
    - '4'
    - '5'
    - '6'
    - '7'
    - '8'
  initial:
    - - ''
      - ''
      - ''
      - ''
      - ''
      - ''
      - ''
      - ''
    - - ''
      - ''
      - ''
      - ''
      - ''
      - ''
      - ''
      - ''
    - - ''
      - ''
      - ''
      - ''
      - ''
      - ''
      - ''
      - ''
    - - ''
      - ''
      - ''
      - ''
      - ''
      - ''
      - ''
      - ''
  kind: grid
  legend:
    - key: atlas
      label: アセットに入っている文字
      mark: 入
      tone: blue
    - key: used
      label: 画面で使っている文字
      mark: 使
      tone: green
    - key: missing
      label: 入っていない文字(豆腐)
      mark: □
      tone: pink
  question: 表示したい文字は、フォントアセットの中にどうなる?
  rowLabel: フォントアセット
  rows:
    - 行1
    - 行2
    - 行3
    - 行4
  steps:
    - callout:
        label: アセットの中身
        value: 0文字
      short: TMPを導入
      verdict: TextMeshProを使うと決めただけでは、文字の画像データはまだ無い
    - callout:
        label: 入れた文字(例)
        value: 16文字
      cells:
        0,0: atlas
        0,1: atlas
        0,2: atlas
        0,3: atlas
        0,4: atlas
        0,5: atlas
        0,6: atlas
        0,7: atlas
        1,0: atlas
        1,1: atlas
        1,2: atlas
        1,3: atlas
        1,4: atlas
        1,5: atlas
        1,6: atlas
        1,7: atlas
      short: アセット作成
      values:
        0,0: ス
        0,1: コ
        0,2: ア
        0,3: ':'
        0,4: '0'
        0,5: '1'
        0,6: '2'
        0,7: '3'
        1,0: '4'
        1,1: '5'
        1,2: '6'
        1,3: '7'
        1,4: '8'
        1,5: '9'
        1,6: 点
        1,7: 数
      verdict: フォントから専用アセットを作り、使う文字の画像を入れる。静的アセットでは日本語の絞り込みが効く
    - cells:
        0,0: used
        0,1: used
        0,2: used
        0,3: used
        0,4: used
      focus:
        - 0,0
        - 0,1
        - 0,2
        - 0,3
        - 0,4
      short: テキスト配置
      verdict: '○ UIに「スコア: 0」と置くと、アセットの文字が使われて鮮明に表示される'
    - cells:
        0,0: used
        0,1: used
        0,2: used
        0,3: used
        0,4: used
      focus:
        - 0,0
        - 0,1
        - 0,2
      short: 見た目を整える
      verdict: 大きさ・色・縁取り・揃えを変えても、使う文字そのものはアセットのまま
    - cells:
        0,4: atlas
        1,0: used
        2,0: missing
      focus:
        - 1,0
        - 2,0
      short: 値を変える
      values:
        2,0: □
      verdict: '△ label.text = "スコア: 4" は表示できるが、静的アセットに無い文字は豆腐(□)になる。動的アセット／フォールバックでは自動追加・代替表示されうる'
  summary: 静的フォントアセットでは、入っている文字だけ表示でき、無い文字は豆腐になる。動的アセット／フォールバックでは自動追加・代替表示されうる。
tips:
  - 静的アセットで豆腐になったら、文字が含まれているかと動的・フォールバック設定を確かめる
  - 静的アセットで日本語を使うときは使う文字に絞るとサイズを抑えられる。動的では実行時に追加される
  - スコアなど変わる値は、TMP_Textの参照を持ってtextプロパティで書き換えるとよい
---

## 概要

**TextMeshPro**(TMP)は、Unityのテキスト表示の標準的な仕組み。拡大しても文字が鮮明で、縁取りや影などの効果も付けられる。日本語など、多くの文字を使うときは、**フォントアセット**の作り方に注意する。

## 基礎文法

| 要素 | 役割 |
| --- | --- |
| TMP_Text | テキストを扱う基本のクラス |
| フォントアセット | TMPが使う、文字の画像データ |

## つまずきやすい点

- 静的フォントアセットに使いたい文字が含まれていないと、表示されない(豆腐のような四角になる)。動的フォントアセットでは実行時にグリフが追加され、フォールバックフォントで補う設定もある
- 静的アセットでは文字数の多い言語でアセットが大きくなるため、必要な文字に絞る方法もある
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```csharp
using TMPro;
using UnityEngine;

public class ScoreText : MonoBehaviour
{
    [SerializeField] private TMP_Text label;

    public void SetScore(int score)
    {
        label.text = $"スコア: {score}";
    }
}
```
