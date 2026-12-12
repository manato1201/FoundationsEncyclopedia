---
name: Cinemachineの基礎
category: ツール別
subcategory: Unity
summary: Cinemachineは、カメラの追従や切り替えを、スクリプトを書かずに設定できるパッケージ。
operationSteps:
  - label: Cinemachineを導入する
    note: Package Managerから、Cinemachineのパッケージを入れる
  - label: 仮想カメラ(Virtual Camera)を作る
    note: 実際のカメラではなく、「どう映すか」を記録した仮想のカメラを置く
  - label: 追従と注視の対象を設定する
    note: Follow(追いかける対象)とLook At(見る対象)を指定する
  - label: メインカメラの Brain が仮想カメラを選ぶ
    note: メインカメラに付く Cinemachine Brain が、使う仮想カメラを選び、滑らかに切り替える
  - label: 優先度で切り替える
    note: 複数の仮想カメラをアクティブにしたうえで、優先度(Priority)の高いほうを選ばせて、カメラを切り替える
visual:
  kind: graph
  directed: true
  question: 仮想カメラが2台あるとき、画面を映すのはどちら?
  legend:
    - key: vcam
      label: 仮想カメラ
      tone: blue
      mark: 仮
    - key: active
      label: 選択中(Priority高)
      tone: green
      mark: ●
    - key: link
      label: Follow / Look At
      tone: amber
      mark: →
    - key: main
      label: メインカメラ(Brain)
      tone: pink
      mark: 実
  nodes:
    - id: player
      label: プレイヤー
      x: 10
      'y': 20
    - id: boss
      label: ボス
      x: 10
      'y': 80
    - id: vcamA
      label: 追従Cam
      x: 45
      'y': 20
      hidden: true
    - id: vcamB
      label: ボスCam
      x: 45
      'y': 80
      hidden: true
    - id: main
      label: メインCam
      x: 85
      'y': 50
      hidden: true
  edges:
    - from: vcamA
      to: player
      hidden: true
    - from: vcamB
      to: boss
      hidden: true
    - from: main
      to: vcamA
      hidden: true
    - from: main
      to: vcamB
      hidden: true
  steps:
    - short: 導入する
      focus:
        - player
        - boss
      verdict: Package ManagerからCinemachineを入れる。対象はプレイヤーとボス
    - short: 仮想カメラ作成
      nodes:
        vcamA: vcam
        vcamB: vcam
      focus:
        - vcamA
        - vcamB
      verdict: 「どう映すか」を記録した仮想カメラを2台置く。まだ画面は映していない
    - short: 対象を設定
      edges:
        vcamA>player: link
        vcamB>boss: link
      verdict: 追従CamはプレイヤーをFollow/Look Atし、ボスCamはボスを見る
    - short: Brainが選ぶ
      nodes:
        main: main
        vcamA: active
      edges:
        main>vcamA: link
      focus:
        - main
        - vcamA
      verdict: 実際に映すのはメインカメラ1台。BrainがPriorityの高い追従Cam(10)を選ぶ
    - short: 優先度で切替
      nodes:
        vcamA: vcam
        vcamB: active
      edges:
        main>vcamB: link
      focus:
        - vcamB
        - main
      verdict: ○ アクティブなボスCamのPriorityを20に上げると、Brainが滑らかに切り替える
  summary: 仮想カメラは映し方の設定、メインカメラのBrainがアクティブな中から優先度で1台を選んで映す。切り替えは優先度の上げ下げ。
tips:
  - 仮想カメラの設定が反映されないときは、メインカメラにBrainが付いているか確かめる
  - 切り替えはアクティブな仮想カメラ同士でPriorityの数値で決まるので、非アクティブでないかと数値を確かめるとよい
  - 版でコンポーネント名が変わることがあるので、使っている版のドキュメントで名前を確かめる
---

## 概要

Cinemachineは、Unityで、カメラの動きを**設定だけで**作るためのパッケージ。プレイヤーの追従、シーンに合わせたカメラの切り替え、滑らかな遷移などを、スクリプトを書かずに実現できる。

## 基礎文法

| 要素              | 役割                                                 |
| ----------------- | ---------------------------------------------------- |
| Virtual Camera    | 「どう映すか」を設定した仮想のカメラ(複数置ける)     |
| Cinemachine Brain | メインカメラに付き、有効な仮想カメラを選んで反映する |
| Follow / Look At  | 追いかける対象と、見る対象                           |
| Priority          | 複数の仮想カメラのうち、どれを使うかを決める優先度   |

## つまずきやすい点

- 実際に画面を映すのは、メインカメラ1台。仮想カメラは、その位置や向きを決める役割
- メインカメラに Cinemachine Brain が付いていないと、仮想カメラの設定が反映されない
- パッケージの版によって、コンポーネントの名前や構成が変わる場合がある。使っている版のドキュメントで確認する

## 実装例(コード)

```csharp
using Unity.Cinemachine;  // 版によって名前空間が異なる場合がある(古い版は Cinemachine)
using UnityEngine;

public class CameraSwitcher : MonoBehaviour
{
    [SerializeField] private CinemachineCamera bossCamera;

    public void FocusBoss()
    {
        bossCamera.Priority = 20;  // 優先度を上げて、このカメラに切り替える
    }
}
```
