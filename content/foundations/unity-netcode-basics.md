---
name: Netcode for GameObjectsの基礎
category: ツール別
subcategory: Unity
masteryBadge: advanced
summary: 複数のプレイヤー間でオブジェクトの状態を同期させる、Unity公式のマルチプレイヤーネットワーキングフレームワーク。
operationSteps:
  - label: "ネットワークの役割を決める"
    note: "ホスト・サーバー・クライアントのどれになるかを決める"
  - label: "NetworkManagerを設定する"
    note: "接続の管理を行う、NetworkManagerを用意する"
  - label: "NetworkObjectを付ける"
    note: "同期したいオブジェクトに、NetworkObjectを付ける"
  - label: "NetworkVariableで状態を同期する"
    note: "値を、サーバーから、全員へ同期する"
  - label: "RPCで処理を呼び出す"
    note: "サーバーやクライアントの、関数を呼び出す"
  - label: "接続して確認する"
    note: "複数のクライアントで、同期を確かめる"
visual:
  actors:
    - id: a
      label: クライアントA
    - id: s
      label: サーバー(ホスト)
    - id: b
      label: クライアントB
  kind: sequence
  legend:
    - key: auth
      label: 権威を持つ
      mark: 権
      tone: green
  messages:
    - from: a
      id: connect
      label: 接続する
      to: s
    - from: s
      id: spawn
      label: NetworkObjectを生成・同期
      to: a
    - from: s
      id: spawn-b
      label: NetworkObjectを生成・同期
      to: b
    - from: a
      id: rpc
      label: TakeDamageServerRpc(30)
      to: s
    - from: s
      id: calc
      label: 'hp.Value: 100 → 70'
      to: s
    - from: s
      id: sync
      label: NetworkVariable hp=70 を同期
      to: a
    - from: s
      id: sync-b
      label: NetworkVariable hp=70 を同期
      to: b
    - from: s
      id: fx
      label: ClientRpcで演出だけ再生
      to: a
    - from: s
      id: fx-b
      label: ClientRpcで演出だけ再生
      to: b
  question: クライアントがダメージを与えたとき、HPの確定はどこで行われる?
  steps:
    - short: 役割決定
      state:
        s: auth
      verdict: ホストをサーバー役に決め、信頼すべき計算はサーバー側に置く
    - send:
        - connect
      short: Manager設定
      verdict: NetworkManager が接続を受け付け、クライアントAが参加する
    - send:
        - spawn
        - spawn-b
      short: Object同期
      verdict: NetworkObject を付けた敵が、全クライアントに生成・同期される
    - send:
        - rpc
        - calc
      short: 状態同期
      verdict: ○ ダメージは RequireOwnership=false の ServerRpc で依頼し、サーバーが妥当性を検証して hp を確定する(100→70)
    - send:
        - sync
        - sync-b
        - fx
        - fx-b
      short: RPC呼び出し
      verdict: hp=70 は NetworkVariable で全員へ同期され、演出は ClientRpc で再生される
    - short: 接続確認
      verdict: 複数クライアントで hp=70 が一致するか、遅延を入れた状態でも確かめる
  summary: 判定と状態の確定はサーバー、クライアントは依頼と演出。同期は NetworkVariable と RPC で分ける。
tips:
  - 当たり判定や勝敗の確定をクライアントだけで決めず、サーバー側で計算して結果だけを同期する
  - ローカルの遅延ゼロ環境だけで試さず、遅延をシミュレートして動きのカクつきを確かめる
  - 演出は ClientRpc、状態の確定は NetworkVariable と分けると、同期の食い違いを追いやすい
---

## 概要

Netcode for GameObjectsは、Unity公式のマルチプレイヤー向けネットワーキングフレームワーク。ホストとなるサーバー(または「ホストクライアント」)を中心に、複数のクライアント間でGameObjectの状態(位置、体力等)を同期させる仕組みを提供する。[WebSocketの基礎](/foundations/websocket-basics)や[TCPとUDPの違い](/foundations/tcp-vs-udp)で扱ったネットワーク通信の概念を、ゲーム向けに抽象化したものといえる。

## 基礎文法

```csharp
using Unity.Netcode;

public class PlayerHealth : NetworkBehaviour
{
    // NetworkVariableは自動的に全クライアントへ同期される
    private NetworkVariable<int> hp = new NetworkVariable<int>(100);

    // 敵がサーバー所有でも非所有者から呼べるよう RequireOwnership=false。
    // その分、サーバー側で妥当性(距離・クールダウン等)を検証してから確定する
    [ServerRpc(RequireOwnership = false)]
    void TakeDamageServerRpc(int amount)
    {
        // サーバー上でのみ実行される処理(信頼できる計算はサーバー側で行う)
        hp.Value -= amount;
    }
}
```

- `NetworkVariable`: 値が変わると自動的に他のクライアントへ同期される変数
- `ServerRpc`: クライアントからサーバーへ処理の実行を依頼する
- `ClientRpc`: サーバーからクライアントへ処理の実行を依頼する

## つまずきやすい点

- クライアント側で直接ゲームの結果を確定させてしまう(例えば当たり判定の成否をクライアントだけで決める)設計は、チート行為(改造クライアントでの不正)を許しやすい。ダメージ計算や勝敗判定のような「信頼すべき処理」はサーバー側([Server Componentsの発想](/foundations/server-vs-client-components)にも通じる、権威をどこに置くかという考え方)で行うのが基本
- ネットワーク越しの同期には必ず遅延([プロセスとスレッドの違い](/foundations/process-vs-thread)とは別の、ネットワーク由来の遅延)が伴う。この遅延を隠すための補間・予測処理を入れないと、他プレイヤーの動きがカクついて見えることがある
- ローカル環境(遅延がほぼゼロ)でのテストだけでは、実際のネットワーク環境で起きる遅延・パケットロスによる問題に気づけないことが多い。意図的に遅延をシミュレートするツールでのテストが実務的に重要になる

## 実装例(コード)

```csharp
[ClientRpc]
void ShowDamageEffectClientRpc(int amount)
{
    // 全クライアントで演出だけを再生する(判定自体はサーバーで確定済み)
    PlayHitEffect(amount);
}
```
