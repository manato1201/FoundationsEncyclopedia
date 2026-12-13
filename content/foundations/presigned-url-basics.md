---
name: "署名付きURLの基礎"
category: IT知識
subcategory: クラウド
summary: "非公開のファイルに対して、期限と操作を限定した一時的なアクセス許可をURL自体に埋め込む仕組み。"
operationSteps:
  - label: "ファイルは非公開のまま置く"
    note: "ストレージ側の公開設定は開けない"
  - label: "サーバーが署名付きURLを発行する"
    note: "対象・操作(取得など)・有効期限を署名に含める"
  - label: "利用者がそのURLで直接取得する"
    note: "ファイル本体はサーバーを経由しない"
  - label: "期限を過ぎると使えなくなる"
    note: "同じURLでも期限後は拒否される"
visual:
  kind: sequence
  question: "非公開のまま、どうやって一時的に渡す?"
  legend:
    - { key: ask, label: "要求", tone: blue }
    - { key: grant, label: "許可の発行", tone: green }
    - { key: deny, label: "拒否", tone: pink }
  actors:
    - { id: user, label: "利用者" }
    - { id: app, label: "アプリサーバー" }
    - { id: store, label: "ストレージ" }
  messages:
    - { id: m1, from: user, to: app, label: "ダウンロードしたい", key: ask }
    - { id: m2, from: app, to: app, label: "権限を確認し署名する", note: "期限は例として15分", key: grant }
    - { id: m3, from: app, to: user, label: "署名付きURLを返す", key: grant }
    - { id: m4, from: user, to: store, label: "URLで直接取得", key: ask }
    - { id: m5, from: store, to: user, label: "ファイル本体", key: grant }
    - { id: m6, from: user, to: store, label: "期限後に再利用", key: ask }
    - { id: m7, from: store, to: user, label: "期限切れで拒否", key: deny }
  steps:
    - send: [m1]
      short: "要求"
      verdict: "ファイルは非公開のまま。利用者はまずアプリに要求する"
    - send: [m2, m3]
      short: "署名して発行"
      verdict: "対象・操作・期限(例:15分)を署名に含めたURLを発行する"
    - send: [m4, m5]
      short: "直接取得"
      verdict: "○ 本体はストレージから直接届き、アプリサーバーを経由しない"
    - send: [m6, m7]
      callout: { value: "15分だけ有効", label: "例の有効期限" }
      short: "期限切れ"
      verdict: "× 期限を過ぎたURLは、署名が正しくても拒否される"
  summary: "公開設定は開けず、期限と操作を限定した許可だけをURLに埋めて渡す。"
tips:
  - "有効期限は、ダウンロード開始に必要な分だけ短くする。転送自体の時間とは別に考えてよい"
  - "アップロード用は書き込み先キーを固定し、サイズ上限が要る場合は署名付きPOSTのポリシー等、上限を強制できる方式を使う"
  - "URLを知る人は誰でも使えるため、ログやチャットに貼らない運用を決めておく"
---

## 概要

署名付きURL(presigned URL)は、非公開のオブジェクトストレージなどに対して、「このファイルの取得だけ、15分間だけ許可する」といった一時的な許可を、署名としてURLに埋め込んだもの。ストレージ側の公開設定は開けないまま渡せるが、URLを知る人は誰でも期限内に使える。

## 仕組み

- 発行は、権限を持つアプリサーバーが行う。対象・操作(取得/アップロード)・有効期限を決め、秘密鍵で署名する
- 受け取った利用者は、そのURLでストレージへ直接アクセスする。ファイル本体がアプリサーバーを経由しないため、大きなファイルでもサーバーの負荷にならない
- ストレージは署名と期限を検証し、どちらかが合わなければ拒否する
- URLの中身を書き換えると署名が合わなくなるため、対象や期限を後から延ばすことはできない

## つまずきやすい点

- URLを知っている人は、ログインしていなくても期限内は使える。パスワードと同じ扱いで、共有範囲に注意する
- 期限は「アクセス開始」の期限であることが多く、大きなファイルの転送中に切れるとは限らない。仕様はサービスごとに確認する
- 発行前に、要求した利用者にそのファイルを見る権限があるかを確認するのはアプリ側の仕事。署名は確認の代わりにならない

## 実装例(コード)

```python
# AWS SDK for Python (boto3) での発行例
import boto3

s3 = boto3.client("s3")
url = s3.generate_presigned_url(
    "get_object",
    Params={"Bucket": "my-app-assets", "Key": "private/report.pdf"},
    ExpiresIn=900,  # 15分 = 900秒
)
print(url)
```
