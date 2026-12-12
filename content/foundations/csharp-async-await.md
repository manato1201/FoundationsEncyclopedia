---
name: async/awaitによる非同期処理の基礎
category: プログラミング言語
subcategory: C#
masteryBadge: review
summary: 時間のかかる処理を「待っている間も他の処理を進められる」形で書くための構文。UI/ゲームループの応答性維持に直結する。
operationSteps:
  - label: "時間のかかる処理を見つける"
    note: "ネットワークやファイルの待ちなど、結果を待つ処理を探す"
  - label: "asyncのメソッドにする"
    note: "メソッドに async を付けて、戻り値を Task にする"
  - label: "awaitで完了を待つ"
    note: "待っているあいだ、呼び出し元のスレッドは、ほかの仕事を続けられる"
  - label: "完了したら続きを実行する"
    note: "結果が返ったら、awaitの次の行から再開する"
  - label: "例外の扱いを確認する"
    note: "非同期の中の例外も、try-catch で受け取れる"
visual:
  kind: sequence
  question: await で待っている間、呼び出し元のスレッドはどうなる?
  legend:
    - key: call
      label: 呼び出し
      tone: blue
      mark: →
    - key: wait
      label: 制御を返す(スレッドは空く)
      tone: amber
      mark: 返
    - key: done
      label: 完了・再開
      tone: green
      mark: ○
    - key: err
      label: 例外
      tone: pink
      mark: ×
  actors:
    - id: ui
      label: ボタン処理
      note: UIスレッド
    - id: fetch
      label: FetchDataAsync
      note: asyncメソッド
    - id: net
      label: ネットワーク
      note: 時間のかかる処理
  messages:
    - id: find
      from: ui
      to: ui
      label: 通信の待ちを見つける
      key: call
    - id: call
      from: ui
      to: fetch
      label: await FetchDataAsync(url)
      note: 戻り値は Task<string>
      key: call
    - id: req
      from: fetch
      to: net
      label: GetStringAsync で要求
      key: call
    - id: ret
      from: fetch
      to: ui
      label: await で制御を返す
      note: スレッドは止まらない
      key: wait
    - id: resp
      from: net
      to: fetch
      label: 応答が返る
      key: done
    - id: resume
      from: fetch
      to: ui
      label: 結果を渡して再開
      note: await の次の行から
      key: done
    - id: exc
      from: fetch
      to: ui
      label: 失敗時は例外が届く
      note: try-catch で受け取れる
      key: err
  steps:
    - short: 見つける
      send:
        - find
      verdict: ネットワーク通信のような、結果を待つ処理が非同期化の対象になる
    - short: asyncにする
      send:
        - call
      verdict: async を付け、戻り値を Task<string> にして呼び出す
    - short: awaitで待つ
      send:
        - req
        - ret
      verdict: ○ await で制御が呼び出し元に戻り、UIスレッドは他の仕事を続けられる
    - short: 再開する
      send:
        - resp
        - resume
      state:
        ui: done
      verdict: 応答が返ると await の次の行から再開し、結果を表示できる
    - short: 例外
      send:
        - exc
      state:
        ui: err
      verdict: 非同期の中の例外も try-catch で受け取れる。async void だと受け取れない
  summary: await はスレッドを止めずに制御を返し、完了後に続きを再開する。例外は try-catch で受け取れる形にしておく。
tips:
  - async void はイベントハンドラ以外では使わず、Task を返して例外を受け取れる形にするとよい。
  - await を書き忘れた Task がないか、呼び出し箇所を検索して確かめるとよい。
  - 複数の処理は先に開始してTaskを受け取り、Task.WhenAll でまとめて待つと、1つずつ await するより早く終わるか確かめるとよい。
---

## 概要

`async`/`await`は、時間のかかる処理(ファイルI/O、ネットワーク通信など)を、呼び出し元のスレッドをブロックせずに書くための構文。`await`した箇所でメソッドの実行はいったん呼び出し元に制御を返し、非同期処理が完了した時点で残りの処理が再開される。

## 基礎文法

```csharp
async Task<string> FetchDataAsync(string url)
{
    using var client = new HttpClient();
    string result = await client.GetStringAsync(url);
    return result;
}

async void OnButtonClick()
{
    string data = await FetchDataAsync("https://example.com");
    Debug.Log(data); // FetchDataAsyncの完了後にここが実行される
}
```

- `async`: そのメソッドが非同期メソッドであることを示す修飾子
- `await`: `Task`/`Task<T>`の完了を待ち、その間は呼び出し元スレッドをブロックしない
- `Task`: 戻り値のない非同期処理、`Task<T>`: 型`T`の結果を返す非同期処理

## つまずきやすい点

- `async void`はイベントハンドラ以外では避けるべきとされる。例外が呼び出し元でキャッチできず、非同期処理の完了を待つこともできないため
- `await`を書き忘れて`Task`をそのまま無視すると(fire-and-forget)、例外が握りつぶされたり、処理順序が意図と異なったりする
- UIスレッド(Unityのメインスレッド等)で重い同期処理を`await`なしに実行すると、非同期化した意味がなくフレームが止まる。非同期化は「重い処理をどこで実行するか」も合わせて設計する必要がある

## 実装例(コード)

```csharp
async Task LoadAllAsync(IEnumerable<string> urls)
{
    var tasks = urls.Select(url => FetchDataAsync(url));
    string[] results = await Task.WhenAll(tasks); // 複数の非同期処理を並行して待つ
}
```
