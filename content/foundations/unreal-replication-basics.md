---
name: レプリケーション(ネットワーク同期)の基礎
category: ツール別
subcategory: UnrealEngine
masteryBadge: advanced
summary: サーバー上のActorの状態を、接続中の各クライアントへ自動的に同期させるUnrealのネットワーキング機構。
operationSteps:
  - label: "サーバーが正しい状態を持つ"
    note: "ゲームの状態は、サーバーが、管理する"
  - label: "変数をReplicatedにする"
    note: "同期したい変数に、ReplicatedUsingの設定をする"
  - label: "Actorのレプリケーションを有効にする"
    note: "そのActorを、同期の対象にする"
  - label: "RPCで操作を伝える"
    note: "クライアントからサーバーへ、操作を依頼する"
  - label: "サーバーから各クライアントへ送られる"
    note: "判定後の変数の変化が、接続中のクライアントへ送られる"
  - label: "通知で見た目を更新する"
    note: "ReplicatedUsingのOnRep通知で、クライアント側の表示を更新する"
visual:
  actors:
    - id: clientA
      label: クライアントA
      note: 操作する側
    - id: server
      label: サーバー
      note: 正しい状態
    - id: clientB
      label: クライアントB
      note: 見る側
  kind: sequence
  legend:
    - key: authority
      label: 正しい状態を持つ
      mark: 正
      tone: violet
    - key: synced
      label: 同期済み
      mark: 同
      tone: green
  messages:
    - from: server
      id: m1
      key: authority
      label: Health=100を保持
      to: server
    - from: clientA
      id: m2
      key: authority
      label: ServerFire RPC
      note: 発射を依頼
      to: server
    - from: server
      id: m3
      key: synced
      label: Health=80を同期
      to: clientA
    - from: server
      id: m4
      key: synced
      label: Health=80を同期
      to: clientB
    - from: clientA
      id: m5
      key: synced
      label: 体力バーを80へ更新
      to: clientA
    - from: clientB
      id: m6
      key: synced
      label: 体力バーを80へ更新
      to: clientB
  question: サーバーで体力が80になると、各クライアントはどうなる?
  steps:
    - send:
        - m1
      short: サーバーが正
      state:
        server: authority
      verdict: Health100の正しい状態はサーバーが持つ
    - short: Replicated
      state:
        server: authority
      verdict: HealthへReplicatedUsing=OnRep_Healthを付け、登録も忘れずに行う
    - short: 同期対象
      state:
        clientA: synced
        clientB: synced
      verdict: Actorのレプリケーションを有効にして同期対象にする
    - send:
        - m2
      short: RPC
      verdict: クライアントは直接変えず、RPCでサーバーへ発射を依頼する
    - send:
        - m3
        - m4
      short: 送られる
      verdict: ○ サーバーが判定して80になったHealthが両クライアントへ送られる
    - send:
        - m5
        - m6
      short: 見た目更新
      verdict: ○ OnRep_Healthの通知を受けて両画面の体力バーが80へ変わる
  summary: 状態はサーバーが決めて配り、クライアントの操作はRPCで依頼する。
tips:
  - Replicatedを付けたらGetLifetimeReplicatedPropsへの登録まで済んだか確かめる
  - 位置のような頻繁な送信はUnreliable、重要な一度きりの出来事はReliableと使い分けるとよい
  - 二重処理や無反応が出たらHasAuthorityで、どちら側で実行されているか確かめる
---

## 概要

Unreal Engineのレプリケーションは、サーバー権威(サーバーが「正しい状態」を持つ)モデルに基づき、Actorの変数や関数呼び出しを、接続している各クライアントへ自動的に反映する仕組み。[Unity Netcode for GameObjectsの基礎](/foundations/unity-netcode-basics)と同様の目的を持つが、Unreal独自のマクロと概念([データベースのレプリケーション](/foundations/database-replication-basics)とは異なる、ゲーム内オブジェクトの同期という文脈)で実現されている。

## 基礎文法

```cpp
UCLASS()
class APlayerCharacter : public ACharacter
{
    UPROPERTY(ReplicatedUsing = OnRep_Health) // 同期され、値が変わるとOnRep_Healthが呼ばれる
    int32 Health;

    UFUNCTION(Server, Reliable) // クライアントからサーバーへ実行を依頼する
    void ServerFire();

    UFUNCTION(NetMulticast, Reliable) // サーバーから全クライアントへ実行を依頼する
    void MulticastPlayFireEffect();
};
```

## つまずきやすい点

- `Replicated`だけを指定しても、対応する`GetLifetimeReplicatedProps`関数内で明示的に登録しないと、実際には同期されない。この登録を忘れることは初学者が最も頻繁につまずくポイントの1つ
- `Reliable`(確実に届くまで再送する)と`Unreliable`(届かなくても再送しない)の使い分けを誤ると、パフォーマンスと信頼性のバランスが崩れる。頻繁に送信される位置情報等は`Unreliable`、重要な1回きりのイベント([TCPとUDPの違い](/foundations/tcp-vs-udp)の設計思想に近い判断)は`Reliable`が適していることが多い
- サーバーとクライアントで同じコードが実行される部分と、サーバー側だけ・クライアント側だけで実行される部分の区別を誤ると、意図しない二重処理や、逆に処理が一切実行されない状況が起きる。`HasAuthority()`のようなチェックで、今どちら側で実行されているかを明示的に確認する必要がある

## 実装例(コード)

```cpp
void APlayerCharacter::GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& OutLifetimeProps) const
{
    Super::GetLifetimeReplicatedProps(OutLifetimeProps);
    DOREPLIFETIME(APlayerCharacter, Health); // 明示的な登録が必要
}
```
