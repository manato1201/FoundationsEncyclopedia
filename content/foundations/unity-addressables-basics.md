---
name: Addressablesの基礎
category: ツール別
subcategory: Unity
masteryBadge: advanced
summary: アセットを「アドレス」という文字列キーで管理し、ロード方法(同梱/ダウンロード配信等)を柔軟に切り替えられる仕組み。
operationSteps:
  - label: "アセットをAddressableにする"
    note: "アセットへ、アドレス(文字列のキー)を設定する"
  - label: "グループに分ける"
    note: "アセットをグループにまとめ、Bundle Modeでバンドルへの詰め方を決める"
  - label: "ビルドする"
    note: "アセットバンドルとして、ビルドする"
  - label: "アドレスで読み込む"
    note: "コードから、アドレスを指定して、非同期で読み込む"
  - label: "使い終わったら解放する"
    note: "読み込んだアセットを、解放してメモリを空ける"
visual:
  kind: zones
  question: アドレス「Enemy_Slime」で読み込んだアセットは、どこから来てどこへ行く?
  legend:
    - key: addr
      label: アドレス付き
      tone: blue
      mark: 鍵
    - key: loaded
      label: メモリ上にある
      tone: green
      mark: ●
    - key: freed
      label: 解放済み
      tone: gray
      mark: ×
  zones:
    - id: proj
      label: プロジェクト
      note: アセットの置き場
    - id: bundle
      label: アセットバンドル
      note: グループ設定で詰め方が決まる配信物
    - id: mem
      label: メモリ
      note: 読み込み済み
  items:
    - id: slime
      label: Enemy_Slime(プレハブ)
    - id: bg
      label: 背景テクスチャ
    - id: bgm
      label: BGM
  steps:
    - short: アドレス設定
      place:
        slime: proj
        bg: proj
        bgm: proj
      state:
        slime: addr
      highlight:
        - slime
      zoneFocus:
        - proj
      verdict: スライムのプレハブに、アドレス「Enemy_Slime」という文字列のキーを付ける
    - short: グループ分け
      state:
        bg: addr
        bgm: addr
      highlight:
        - bg
        - bgm
      verdict: 敵グループと背景グループに分け、詰め方や配置をグループ設定で決める
    - short: ビルド
      place:
        slime: bundle
        bg: bundle
        bgm: bundle
      zoneFocus:
        - bundle
      verdict: グループの設定(Bundle Mode)で決まる詰め方でアセットバンドルになる。同梱かリモート配信かはグループ設定で決めておく
    - short: 読み込む
      place:
        slime: mem
      state:
        slime: loaded
      highlight:
        - slime
      zoneFocus:
        - mem
      verdict: ○ LoadAssetAsync("Enemy_Slime")で、置き場所を意識せず非同期に読み込む
    - short: 解放する
      place:
        slime: bundle
      state:
        slime: freed
      highlight:
        - slime
      verdict: △ Releaseを忘れると参照カウントが残り、メモリを圧迫し続ける
  summary: アドレスというキーで参照し、必要なものだけ読み込んで、使い終わったら解放する。Resourcesとの違いは、全アセットがビルドに含まれるか、アドレス参照で配置(同梱/リモート)を切り替えられるか。
tips:
  - 読み込みのたびにReleaseと対になっているか確かめると、解放し忘れによるメモリ圧迫を防げる
  - アドレス名は文字列なので、名前を変えたらコード側の指定も合わせて検索して直すとよい
  - リモート配信を使う場合は、ダウンロード失敗時の表示と再試行を用意してから公開するとよい
---

## 概要

Addressablesは、アセット(プレハブ、テクスチャ等)を「アドレス」という一意の文字列キーで参照し、そのアセットが実際にどこに配置されているか(ビルドに同梱、リモートサーバーからのダウンロード配信等)を意識せずにロードできるようにするUnityのパッケージ。従来の`Resources`フォルダによるロードや、シーンへの直接参照に比べて、メモリ管理とアセット配信の柔軟性が高い。

## 基礎文法

```csharp
using UnityEngine.AddressableAssets;

// アドレスを指定して非同期にロードする
var handle = Addressables.LoadAssetAsync<GameObject>("Enemy_Slime");
handle.Completed += (op) =>
{
    if (op.Status == AsyncOperationStatus.Succeeded)
    {
        Instantiate(op.Result);
    }
};

// 使い終わったら明示的に解放する
Addressables.Release(handle);
```

## つまずきやすい点

- Addressablesでロードしたアセットは、参照カウントで管理される。`Release`を呼び忘れると、そのアセットがメモリ上に残り続け、[ガベージコレクションの基礎](/foundations/java-garbage-collection-basics)で扱ったような負荷とは別の種類の「解放し忘れ」によるメモリ圧迫を引き起こす
- 従来の`Resources`フォルダは、フォルダに入れた全アセットがビルドに含まれてしまい、アプリのサイズ増大やロード時間の悪化を招きやすかった。Addressablesはこの問題を、必要なアセットだけを個別にロード・アンロードできる設計で解決しようとしている
- リモート配信(CDN経由でのアセットダウンロード、[CDNの基礎](/foundations/cdn-basics)参照)を組み合わせる場合、ネットワークエラーやダウンロード中の状態管理など、ローカルアセットのロードにはなかった考慮事項が増える

## 実装例(コード)

```csharp
// アドレスではなくラベルで複数アセットをまとめてロードする例
Addressables.LoadAssetsAsync<GameObject>("EnemyGroup", null);
```
