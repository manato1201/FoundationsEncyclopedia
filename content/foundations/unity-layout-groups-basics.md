---
name: "Layout Groupの基礎(Unity)"
category: ツール別
subcategory: "Unity"
summary: "UIの子要素を、縦・横・格子に、自動で並べる。要素の数や大きさが変わっても整う。"
operationSteps:
  - label: "並べたいUIをまとめる"
    note: "親のオブジェクトの下に、並べたい要素を置く"
  - label: "Layout Groupを付ける"
    note: "Horizontal・Vertical・Gridのいずれかを、親へ付ける"
  - label: "間隔や余白を設定する"
    note: "要素の間隔(Spacing)や、周囲の余白(Padding)を設定する"
  - label: "大きさの扱いを決める"
    note: "GridではCell Size、Horizontal・Verticalでは子の大きさを自動調整するかを設定する"
  - label: "要素を増減して確認する"
    note: "要素を追加・削除して、自動で並び直されることを確かめる"
visual:
  kind: grid
  question: 3列に固定(Fixed Column Count=3)したGridで、ボタンが3個から5個に増えたら並びはどう整う?
  legend:
    - key: btn
      label: ボタン
      tone: blue
      mark: □
    - key: new
      label: 追加したボタン
      tone: green
      mark: +
  rows:
    - 1行目
    - 2行目
  cols:
    - 1列
    - 2列
    - 3列
  rowLabel: 親(Grid Layout Group)
  steps:
    - short: UIをまとめる
      cells:
        0,0: btn
        0,1: btn
        0,2: btn
      values:
        0,0: 開始
        0,1: 設定
        0,2: 終了
      verdict: 親の下に開始・設定・終了の3ボタンを置く
    - short: Groupを付ける
      focus:
        - 0,0
        - 0,1
        - 0,2
      verdict: 親にGrid Layout Groupを付けると、格子状に自動で並ぶ
    - short: 間隔を設定
      focus:
        - 0,1
      verdict: Spacingで要素の間隔、Paddingで周囲の余白を決める
    - short: 大きさの扱い
      focus:
        - 0,0
        - 0,2
      verdict: Gridでは子はCell Sizeの大きさにそろえられる(Horizontal・Verticalでは自動調整の有無を選べる)。手で動かしてもGroupが戻す
    - short: 増減して確認
      cells:
        1,0: new
        1,1: new
      values:
        1,0: 記録
        1,1: 戻る
      focus:
        - 1,0
        - 1,1
      verdict: ○ 3列固定なので、記録・戻るを足すと2行目へ自動で並ぶ。位置の計算は書かない
  summary: 並びは親のLayout Groupが管理する。要素の増減に合わせて位置が自動で整う(大きさは種類と設定による)。
tips:
  - 子を手で動かしても元に戻されるので、位置はSpacingやPadding側で調整するとよい
  - Layout Groupを深く重ねると計算が重くなるので、階層は浅く保つとよい
  - 中身に合わせて親も伸ばしたいときは、Content Size Fitterとの組み合わせを確かめる
---

## 概要

**Layout Group**は、UIの子要素を、**縦・横・格子状**に自動で並べる仕組み。要素の数が変わるリストや、ボタンの並びでよく使う。**Content Size Fitter**と組み合わせると、中身に合わせて、大きさも変えられる。

## 基礎文法

| 種類 | 並び方 |
| --- | --- |
| Horizontal Layout Group | 横一列 |
| Vertical Layout Group | 縦一列 |
| Grid Layout Group | 格子状 |

## つまずきやすい点

- 子要素の位置や大きさは、Layout Groupが管理する。手で動かしても、元に戻される
- Layout Groupを重ねすぎると、計算が重くなる。階層を浅く保つ
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```csharp
using UnityEngine;
using UnityEngine.UI;

public class ListBuilder : MonoBehaviour
{
    [SerializeField] private RectTransform content;
    [SerializeField] private GameObject itemPrefab;

    public void Add()
    {
        Instantiate(itemPrefab, content);  // VerticalLayoutGroupの子に追加すると、自動で並ぶ
    }
}
```
