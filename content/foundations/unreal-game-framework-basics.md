---
name: ゲームフレームワークの基礎(GameModeとPawnなど)
category: ツール別
subcategory: UnrealEngine
summary: GameMode・PlayerController・Pawn・PlayerStateなどが、それぞれ何を担当するかを整理する。
operationSteps:
  - label: GameModeがゲームのルールを決める
    note: ゲームの進行ルール(参加の受け付け、勝敗など)を担当する。マルチプレイでは、サーバー側にだけ存在する
  - label: PlayerControllerが入力を受け取る
    note: プレイヤーの入力を受け取り、操作する対象(Pawn)を動かす
  - label: Pawnが世界の中の体になる
    note: プレイヤーやAIが操作するキャラクターなど、世界の中に存在する体
  - label: PlayerStateがプレイヤーの情報を持つ
    note: スコアなど、プレイヤーごとの情報を持ち、ほかのプレイヤーにも共有できる
  - label: GameStateがゲーム全体の状態を持つ
    note: 経過時間など、全員が知る必要がある、ゲーム全体の状態を持つ
visual:
  arrows: false
  items:
    - id: mode
      label: GameMode
    - id: gstate
      label: GameState
    - id: controller
      label: PlayerController
    - id: pawn
      label: Pawn
    - id: pstate
      label: PlayerState
  kind: zones
  legend:
    - key: shared
      label: 全員に共有
      mark: 共
      tone: green
    - key: server
      label: サーバーだけ
      mark: サ
      tone: pink
  question: 勝敗のルールとスコアは、どこに置くと全員に見える?
  steps:
    - place:
        mode: server
      short: GameMode
      state:
        mode: server
      verdict: GameModeは勝敗などのルールを担当し、マルチプレイではサーバーにだけ存在する
    - highlight:
        - controller
      place:
        controller: player
      short: 入力を受ける
      verdict: PlayerController(サーバーと所有クライアントに存在)が入力を受け取り、操作する対象を動かす
    - highlight:
        - pawn
      place:
        pawn: player
      short: 体になる
      verdict: Pawnは全クライアントへ複製される世界の中の体で、破棄されてもPlayerControllerは残る
    - place:
        pstate: shared
      short: 個人の情報
      state:
        pstate: shared
      verdict: PlayerStateのスコアは、ほかのプレイヤーにも共有できる
    - place:
        gstate: shared
      short: 全体の状態
      state:
        gstate: shared
      verdict: ○ 経過時間はGameStateに置くと、全員が知ることができる
  summary: ルールはGameMode(マルチプレイではサーバーだけ)、共有したい情報はGameStateとPlayerStateに置く。
  zones:
    - id: server
      label: サーバー
      note: ルールの判定
    - id: shared
      label: 全員に共有
      note: クライアントにも見える
    - id: player
      label: プレイヤー側
      note: 入力と体(複製・共有の範囲は各段の説明参照)
tips:
  - クライアントから参照できない情報は、GameModeではなくGameStateやPlayerStateへ移すとよい
  - 体に固有の操作はPawn、プレイヤーとしての操作はPlayerControllerに置くと迷いにくい
  - リスポーンはPawnが消えてもControllerが残る性質を使うと組み立てやすい
---

## 概要

Unreal Engineには、ゲームの基本的な構造を担う**ゲームフレームワーク**のクラスがある。それぞれの担当を分けて考えると、プレイヤーの操作・ゲームのルール・表示する情報を、整理して作れる。

## 基礎文法

| クラス           | 担当                                         |
| ---------------- | -------------------------------------------- |
| GameMode         | ゲームのルール(サーバー側のみ)               |
| GameState        | ゲーム全体の状態(全員に共有)                 |
| PlayerController | プレイヤーの入力と、操作する対象の管理       |
| Pawn / Character | 世界の中に存在する、操作される体             |
| PlayerState      | プレイヤーごとの情報(スコアなど。全員に共有) |

## つまずきやすい点

- GameModeは、マルチプレイでは**サーバーにだけ**存在する。クライアントから参照できないので、全員に見せたい情報は、GameStateやPlayerStateに置く
- 入力の処理を、PawnとPlayerControllerのどちらに書くかで迷いやすい。「体に固有の操作」はPawn、「プレイヤーとしての操作」はPlayerControllerに置くと整理しやすい
- Pawnが破棄されても、PlayerControllerは残る。リスポーンのしくみは、この違いを利用する

## 実装例(コード)

```cpp
// GameModeで、使うPawnとPlayerControllerを指定する
AMyGameMode::AMyGameMode()
{
    DefaultPawnClass = AMyCharacter::StaticClass();
    PlayerControllerClass = AMyPlayerController::StaticClass();
}
```
