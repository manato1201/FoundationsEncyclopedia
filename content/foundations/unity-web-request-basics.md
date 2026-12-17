---
name: UnityWebRequestの基礎
category: ツール別
subcategory: Unity
summary: HTTP通信でサーバーからデータや画像を取得する仕組み。非同期で進み、完了を待って結果を受け取る。
operationSteps:
  - label: リクエストを作る
    note: URLを指定してGETなどのリクエストを用意する
  - label: SendWebRequestで送る
    note: 送信は非同期に進み、ゲームは止まらない
  - label: 完了を待つ
    note: コルーチンでyieldして、終わるまで待機する
  - label: 成功か失敗かを確認する
    note: resultとresponseCodeで通信の成否を判定する
  - label: データを取り出す
    note: テキストやバイト列、テクスチャとして結果を使う
visual:
  kind: sequence
  question: サーバーからデータが届くまで、ゲームはどう進む?
  legend:
    - { key: send, label: 送信, tone: blue, mark: 送 }
    - { key: wait, label: 待機中, tone: amber, mark: 待 }
    - { key: done, label: 完了, tone: green, mark: 完 }
  actors:
    - { id: game, label: ゲーム }
    - { id: request, label: UnityWebRequest }
    - { id: server, label: サーバー }
  messages:
    - { id: m1, from: game, to: request, label: "Get(url)", note: "リクエスト作成", key: send }
    - { id: m2, from: request, to: server, label: "HTTP GET", note: "非同期に送信", key: send }
    - { id: m3, from: game, to: game, label: "yieldで待機", note: "フレームは進む", key: wait }
    - { id: m4, from: server, to: request, label: "応答データ", note: "本文と状態コード", key: done }
    - { id: m5, from: game, to: game, label: "データを取り出す", note: "成功時のみ", key: done }
  steps:
    - send: [m1]
      verdict: URLを指定してリクエストを作る。この時点ではまだ通信していない
    - send: [m2]
      verdict: SendWebRequestで送信開始。通信は裏で進み、ゲームは止まらない
    - send: [m3]
      state: { game: wait }
      verdict: コルーチンでyieldして待つ。待っている間も描画や入力は続く
    - send: [m4]
      state: { request: done }
      verdict: サーバーから応答が届き、本文とHTTP状態コードがそろう。resultで成否を確認する
    - send: [m5]
      state: { game: done }
      verdict: ○ 成功ならデータを取り出す。失敗時はerrorと状態コードで原因を分ける
  summary: 送信は非同期で、完了を待ってから成否を確認し、データを取り出す。
tips:
  - 失敗時はresultだけでなくresponseCodeとerrorも出し、原因を切り分けるとよい
  - 使い終わったUnityWebRequestはusingで破棄し、資源を残さないようにする
  - 通信中であることを画面に出し、二重送信を防ぐと操作感が安定する
---

## 概要

**UnityWebRequest**は、HTTP/HTTPSでサーバーと通信するためのUnity標準の仕組み。ランキングデータの取得、設定ファイルのダウンロード、画像の読み込みなどに使う。

送信は非同期に進み、完了を待つ書き方は[コルーチン](/foundations/unity-coroutines-basics)と組み合わせるのが基本形。JSONの読み書きは[JSONセーブ](/foundations/unity-json-save-system-basics)も参照。

## 仕組み

- `UnityWebRequest.Get(url)` でGETリクエストを作り、`SendWebRequest()` で送信を開始する
- 送信は非同期で、ゲームのフレームは止まらない。コルーチンで `yield return request.SendWebRequest();` と書くと完了まで待てる
- 完了後は `result` で成否を確認する。接続失敗と、HTTPのエラー応答は区別される
- `responseCode` にHTTP状態コード（200、404など）が入る
- 本文は `downloadHandler.text`（文字列）や `downloadHandler.data`（バイト列）で取り出す
- 画像は `UnityWebRequestTexture.GetTexture` のように、用途別の取得方法も用意されている
- 使い終わったら `using` などで破棄する

具体例として、起動時にサーバーからイベント情報のJSONを取り、成功したら画面に反映し、失敗したら前回のキャッシュや既定値を表示する、という流れが典型。

## 実装例(コード)

```csharp
using System.Collections;
using UnityEngine;
using UnityEngine.Networking;

public class EventLoader : MonoBehaviour
{
    [SerializeField] private string url = "https://example.com/event.json";

    private IEnumerator Start()
    {
        using UnityWebRequest request = UnityWebRequest.Get(url);
        yield return request.SendWebRequest();

        if (request.result != UnityWebRequest.Result.Success)
        {
            Debug.LogWarning(
                $"取得失敗: {request.error} (code={request.responseCode})");
            yield break;
        }

        string json = request.downloadHandler.text;
        Debug.Log($"取得成功: {json}");
    }
}
```

`example.com` は例示用のドメイン。実際に使うURLへ差し替えること。

## よくある誤解

- **「SendWebRequestを呼ぶと完了まで止まる」**: 止まらない。待つかどうかはyieldの書き方で決まる
- **「resultが成功なら中身も正しい」**: 通信の成功と、データの形式が正しいことは別。JSONの解析失敗などは別に確認する
- **「失敗は全部同じ扱いでよい」**: 接続できない場合と404では対処が違う。状態コードで分ける

## まとめ

UnityWebRequestは非同期HTTP通信の標準手段。送信して完了を待ち、成否と状態コードを確認してからデータを取り出す、という順序を守るのが要点。
