---
name: RPC(Server・Client・Multicast)の基礎
category: ツール別
subcategory: UnrealEngine
summary: ネットワーク越しに関数を実行させるRPC。依頼先がサーバーか、所有クライアントか、サーバーから全員かで3種を使い分ける。
operationSteps:
  - label: "実行先で種類を選ぶ"
    note: "サーバーで実行はServer、所有クライアントはClient、サーバーから全員へはNetMulticast"
  - label: "UFUNCTIONで宣言する"
    note: "Server・Reliableなどの指定子を付けて関数を宣言する"
  - label: "実装を書く"
    note: "C++では_Implementation関数に、Blueprintではイベントとして中身を書く"
  - label: "クライアントから呼ぶ"
    note: "Server RPCをクライアントで呼ぶと、実行はサーバー側で行われる"
  - label: "結果を全員へ知らせる"
    note: "判定結果の演出はNetMulticastや変数の同期で各画面へ届ける"
visual:
  kind: sequence
  question: "クライアントAが撃ったとき、判定と演出は誰の画面で起きる?"
  legend:
    - { key: request, label: "依頼", tone: amber, mark: "依" }
    - { key: judge, label: "サーバー判定", tone: violet, mark: "判" }
    - { key: effect, label: "演出", tone: green, mark: "演" }
  actors:
    - { id: clientA, label: "クライアントA", note: "撃つ側" }
    - { id: server, label: "サーバー", note: "判定する側" }
    - { id: clientB, label: "クライアントB", note: "見る側" }
  messages:
    - { id: m1, from: clientA, to: server, label: "ServerFire RPC", note: "発射を依頼", key: request }
    - { id: m2, from: server, to: server, label: "命中を判定", note: "当たったか決める", key: judge }
    - { id: m3, from: server, to: clientA, label: "Multicast演出", note: "発射音と光", key: effect }
    - { id: m4, from: server, to: clientB, label: "Multicast演出", note: "発射音と光", key: effect }
    - { id: m5, from: server, to: clientA, label: "Client RPC", note: "反動は本人だけ", key: effect }
  steps:
    - short: "種類を選ぶ"
      state: { server: judge }
      verdict: "依頼はServer、本人への通知はClient、サーバーから全員への演出はNetMulticastと決める"
    - short: "宣言"
      verdict: "UFUNCTION(Server, Reliable)で宣言する。戻り値は持てない"
    - short: "実装"
      verdict: "C++ではServerFire_Implementationに中身を書く"
    - send: [m1, m2]
      short: "依頼と判定"
      verdict: "Aが呼んでも実行はサーバー。命中判定はサーバーだけが行う"
    - send: [m3, m4, m5]
      short: "結果通知"
      verdict: "○ 演出はMulticastで全員へ、反動のような本人向けはClient RPCでAだけへ"
  summary: "RPCは「どこで実行するか」の指定。判定はサーバー、演出は全員、本人のみはClientと分ける。"
tips:
  - Server RPCが届かないときは、Actorのレプリケーションと所有者を確かめる
  - 毎フレーム送るような頻繁なRPCは避け、変数の同期や間引きを検討する
  - 重要な依頼はReliable、落としてもよい通知はUnreliableか確かめる
---

## 概要

**RPC(Remote Procedure Call)**は、ネットワーク越しに別のマシンで関数を実行させる仕組み。[レプリケーション](/foundations/unreal-replication-basics)が「変数の状態」を同期するのに対し、RPCは「発射した」「ドアを開けた」のような**出来事**を伝える。

## 基礎文法

| 種類 | 実行される場所 | 典型的な用途 |
| --- | --- | --- |
| `Server` | サーバー(クライアントから呼ぶ) | 発射・購入などの依頼 |
| `Client` | そのActorを所有するクライアント | 本人だけへの通知・反動 |
| `NetMulticast` | サーバーから呼ぶとサーバーと全クライアント | 発射音・爆発などの演出 |

```cpp
UFUNCTION(Server, Reliable)
void ServerFire();        // クライアントで呼ぶとサーバーで実行される

UFUNCTION(NetMulticast, Unreliable)
void MulticastPlayFireEffect(); // サーバーで呼ぶと全員の画面で実行される
```

## つまずきやすい点

- Server RPCは、レプリケートされ、呼んだクライアントが**所有するActor**でなければ届かない。所有していないActorで呼んでも黙って実行されないことがある
- RPCは戻り値を持てない。結果が欲しい場合は、Client RPCや変数の同期で返してもらう設計にする
- よくある誤解は「Multicastで体力を減らせば全員に同期される」こと。状態の正しさはサーバーが決め、変数の同期で配る。Multicastは演出向き
- `Reliable`(届くまで再送)を多用すると帯域を圧迫する。頻繁で落としてもよい通知は`Unreliable`にする

## 実装例(コード)

```cpp
// ヘッダーでの宣言に対応し、実装は_Implementation側に書く
void APlayerCharacter::ServerFire_Implementation()
{
    // ここはサーバーでだけ実行される。命中判定はサーバーが行う
    MulticastPlayFireEffect();
}

void APlayerCharacter::MulticastPlayFireEffect_Implementation()
{
    // サーバーと全クライアントで実行される演出
}
```

## まとめ

RPCは実行先の指定がすべて。依頼はServer、本人向けはClient、全員への演出はサーバーから呼ぶNetMulticast。状態そのものはレプリケーションで同期し、RPCは出来事を伝える。
