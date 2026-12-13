---
name: ソフト参照と非同期ロードの基礎
category: ツール別
subcategory: UnrealEngine
summary: アセットへの参照を「パスだけ」にして、必要なときに読み込むことで、起動時やレベル開始時の読み込みを減らす。
operationSteps:
- label: ソフト参照で持つ
  note: アセット本体ではなくパスだけを保持する
- label: 必要なときに読み込みを依頼する
  note: 使う直前に非同期ロードを依頼する
- label: 読み込み中は待つ
  note: 完了するまでは本体を使わず、代替表示などでしのぐ
- label: 完了通知で受け取る
  note: 読み込み終わったアセットを受け取って使う
- label: 参照を手放す
  note: 使い終わったらロードのハンドルを解き、解放できる状態にする
visual:
  kind: zones
  question: "大きなアセットを、固まらずに読み込むには?"
  legend:
    - { key: path, label: "パスだけ", tone: gray, mark: "径" }
    - { key: pending, label: "読み込み中", tone: amber, mark: "待" }
    - { key: loaded, label: "使用可能", tone: green, mark: "使" }
  zones:
    - { id: holder, label: "使う側", note: "パスだけ保持" }
    - { id: loader, label: "ローダー", note: "非同期に読む" }
    - { id: disk, label: "置き場", note: "アセット本体" }
  items:
    - { id: path, label: "ソフト参照(パス)" }
    - { id: idle, label: "待機中" }
    - { id: body, label: "アセット本体" }
    - { id: req, label: "ロード依頼" }
    - { id: handle, label: "ロードのハンドル" }
    - { id: prog, label: "読み込み中…" }
    - { id: alt, label: "代替表示" }
    - { id: done, label: "完了通知 ✓" }
    - { id: free, label: "解放できる" }
  steps:
    - short: "パスだけ"
      place: { path: holder, idle: loader, body: disk }
      state: { path: path, idle: path, body: path }
      highlight: [path]
      verdict: "ソフト参照はパスだけを持つ。本体は置き場にあり、まだ読み込まれない"
    - short: "依頼する"
      place: { idle: null, req: loader, handle: holder }
      state: { req: pending, handle: pending }
      highlight: [req]
      verdict: "使う直前にローダーへ非同期ロードを依頼する。ゲームは止まらない"
    - short: "読み込み中"
      place: { body: loader, prog: loader, alt: holder }
      state: { body: pending, prog: pending, alt: pending }
      highlight: [body, prog]
      zoneFocus: [loader]
      verdict: "本体はローダーの中を移動中。完了までは使わず、代替表示で待ちを隠す"
    - short: "完了"
      place: { body: holder, req: null, prog: null, alt: null, done: holder }
      state: { body: loaded, handle: loaded, done: loaded }
      highlight: [done, body]
      verdict: "完了通知で本体を受け取り、ここで初めて使えるようになる"
    - short: "手放す"
      place: { handle: null, done: null, body: disk, free: loader }
      state: { body: path, free: path }
      highlight: [path, free]
      verdict: "○ ハンドルを保持し続けると解放されない。使い終わったら手放す"
  summary: "パスだけ持って必要なときに非同期で読み、完了通知で受け取る。同期ロードの固まりを避ける。"
tips:
- 使う直前に依頼すると間に合わないことがあるので、近づいたら先読みするなど早めに依頼するとよい
- 読み込み完了前に本体へ触るコードを書かず、完了通知の中で使う処理を始めると安全である
- ハンドルを保持し続けるとメモリに残るので、不要になった時点で手放す場所を決めておくとよい
---

## 概要

通常の参照(ハード参照)は、参照先のアセットも一緒に読み込まれる。ソフト参照はアセットのパスだけを保持し、本体は必要なときに読み込む。大きなレベルや大量のアイテムがあるゲームで、起動時やレベル開始時に全部を読み込んで固まるのを避けるための仕組み。

## 仕組み

- C++では`TSoftObjectPtr`や`FSoftObjectPath`がソフト参照にあたる
- `LoadSynchronous`でその場で読み込むこともできるが、読み終わるまで処理が止まる
- 非同期ロードはStreamableManagerへ依頼し、完了通知(デリゲート)で本体を受け取る
- 読み込んだアセットは、ロードのハンドルや強い参照が残っている間は保持される。ソフト参照(パス)だけでは保持されない

## つまずきやすい点

- ソフト参照にしたつもりでも、別の場所からハード参照されていると結局一緒に読み込まれる
- 非同期ロードの完了前に本体を使おうとすると、まだ無いものに触ることになる。使う処理は完了通知の中に書く
- ハンドルや強い参照を保持し続けるとアセットが解放されず、メモリ使用量が減らない

## 実装例(コード)

```cpp
// ソフト参照: パスだけを持つ
UPROPERTY(EditAnywhere)
TSoftObjectPtr<UStaticMesh> MeshToLoad;

// ハンドルを保持している間、アセットは保持される
TSharedPtr<FStreamableHandle> LoadHandle;

FStreamableManager& Manager = UAssetManager::GetStreamableManager();
LoadHandle = Manager.RequestAsyncLoad(MeshToLoad.ToSoftObjectPath(),
    FStreamableDelegate::CreateUObject(this, &AMyActor::OnMeshLoaded));

// 完了通知の中で本体を使う
void AMyActor::OnMeshLoaded()
{
    UStaticMesh* Mesh = MeshToLoad.Get();
}
```
