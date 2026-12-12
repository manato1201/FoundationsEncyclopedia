---
name: "EventSystemとUIの入力の基礎(Unity)"
category: ツール別
subcategory: "Unity"
summary: "EventSystemが、クリックやタッチなどの入力を、UIの要素へ届ける。"
operationSteps:
  - label: "EventSystemがシーンにあることを確認する"
    note: "UIを使うシーンには、EventSystemが必要"
  - label: "入力を受け取る"
    note: "マウスやタッチの入力を、EventSystemが受け取る"
  - label: "Graphic Raycasterで当たりを調べる"
    note: "Canvasが、クリックした位置にあるUIを判定する"
  - label: "UIの要素にイベントを送る"
    note: "ボタンなどへ、クリックされたというイベントを送る"
  - label: "処理を実行する"
    note: "ボタンのOnClickなどに登録した処理が、呼ばれる"
visual:
  kind: sequence
  question: ボタンをクリックしたら、その情報は誰を経由して届く?
  legend:
    - key: input
      label: 入力
      tone: blue
      mark: 押
    - key: judge
      label: 当たり判定
      tone: amber
      mark: '?'
    - key: event
      label: イベント
      tone: green
      mark: →
  actors:
    - id: user
      label: プレイヤー
      note: マウス/タッチ
    - id: es
      label: EventSystem
      note: 仲立ち役
    - id: ray
      label: Graphic Raycaster
      note: Canvas側
    - id: btn
      label: ボタン
      note: OnClick登録済み
  messages:
    - id: check
      from: es
      to: es
      label: シーンに1つあるか確認
      key: judge
    - id: click
      from: user
      to: es
      label: クリック(座標)
      key: input
    - id: ask
      from: es
      to: ray
      label: この座標にUIはある?
      key: judge
    - id: hit
      from: ray
      to: es
      label: ボタンに当たった
      key: judge
    - id: send
      from: es
      to: btn
      label: クリックイベント
      key: event
    - id: run
      from: btn
      to: btn
      label: OnClickの処理を実行
      key: event
  steps:
    - short: 存在を確認
      send:
        - check
      verdict: UIを使うシーンにはEventSystemが1つ必要。ないとボタンは反応しない
    - short: 入力を受ける
      send:
        - click
      verdict: クリックの座標をEventSystemが受け取る。まだボタンは知らない
    - short: 当たりを調べる
      send:
        - ask
        - hit
      verdict: Graphic Raycasterが、その座標にあるUIを判定してボタンだと答える
    - short: イベントを送る
      send:
        - send
      verdict: 当たった要素(ハンドラがなければその親)へ、クリックされたというイベントが送られる
    - short: 処理を実行
      send:
        - run
      verdict: ○ OnClickに登録した処理が呼ばれる。IPointerClickHandlerでも受け取れる
  summary: 入力→EventSystem→当たり判定→要素、の順に届く。ボタンが反応しないときはこの経路のどこかで切れている。
tips:
  - ボタンが反応しないときは、EventSystemがシーンにあるか、重なった透明なUIに遮られていないか確かめる
  - EventSystemはシーンに1つだけ置き、複数ある場合は警告が出ていないか確かめる
  - 入力システムを新旧で切り替えたら、EventSystem側のコンポーネントも合っているか確かめる
---

## 概要

UIのボタンを押したときの反応は、**EventSystem**が仲立ちしている。マウスやタッチの入力を受け取り、画面上のどのUIにあたったかを調べ、その要素へ**イベント**を送る。UIを使うシーンには、EventSystemが必要。

## 基礎文法

| 要素 | 役割 |
| --- | --- |
| EventSystem | 入力をUIへ届ける |
| Graphic Raycaster | UIに当たったかを判定する |
| イベントのインターフェース | IPointerClickHandlerなど |

## つまずきやすい点

- EventSystemがないと、ボタンが反応しない。シーンに1つだけ置く
- 入力システム(新旧)によって、使うコンポーネントが違う。設定を確認する
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```csharp
using UnityEngine;
using UnityEngine.EventSystems;

public class Clickable : MonoBehaviour, IPointerClickHandler
{
    public void OnPointerClick(PointerEventData eventData)
    {
        Debug.Log("クリックされた");
    }
}
```
