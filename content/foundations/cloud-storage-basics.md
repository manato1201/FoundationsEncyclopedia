---
name: クラウドストレージの基礎
category: IT知識
subcategory: クラウド
summary: サーバーのファイルシステムとは異なる、オブジェクトという単位で大量のファイルを保存するサービス。
operationSteps:
  - label: バケットを作成する
    note: オブジェクトを入れる入れ物を用意する
  - label: オブジェクトキーを指定してアップロードする
    menuPath: "aws s3 cp ./local-file.png s3://my-app-assets/images/2026/08/photo.png"
  - label: URLで直接アクセスする
    note: オブジェクトキーがそのままアクセスパスの一部になる
  - label: 公開範囲を設定する
    note: デフォルトは非公開にし、必要な範囲だけ明示的に公開する
visual:
  items:
    - id: photo
      label: images/2026/08/photo.png
    - id: backup
      label: backup/db.dump
    - id: visitor
      label: 閲覧者の要求
  kind: zones
  legend:
    - key: obj
      label: オブジェクト
      mark: O
      tone: cyan
    - key: priv
      label: 非公開
      mark: 鍵
      tone: gray
    - key: pub
      label: 公開した範囲
      mark: 開
      tone: green
    - key: req
      label: アクセス要求
      mark: '?'
      tone: amber
  question: アップロードした photo.png は、どこにどう置かれる?
  steps:
    - place:
        backup: local
        photo: local
      short: バケット作成
      state:
        backup: obj
        photo: obj
      verdict: まず入れ物であるバケット my-app-assets を用意する。中身はまだ空
      zoneFocus:
        - bucket
    - highlight:
        - photo
      place:
        backup: bucket
        photo: bucket
      short: アップロード
      state:
        backup: priv
        photo: priv
      verdict: キーは images/2026/08/photo.png という文字列。フォルダではなく名前の一部
    - highlight:
        - visitor
        - photo
      place:
        visitor: web
      short: URLアクセス
      state:
        visitor: req
      verdict: △ キーがそのままURLのパスになるが、非公開の間は閲覧者には返らない
      zoneFocus:
        - web
        - bucket
    - callout:
        label: 公開したオブジェクト
        value: 1個だけ
      highlight:
        - photo
        - backup
      short: 公開範囲
      state:
        photo: pub
      verdict: ○ images/ 配下だけ公開し、backup/db.dump は非公開のままにする
  summary: バケットの中に、キーという文字列の名前でオブジェクトを平らに置く。既定は非公開にし、必要な範囲だけ明示的に開ける。
  zones:
    - id: local
      label: 手元
      note: アップロード元
    - id: bucket
      label: バケット my-app-assets
      note: オブジェクトの入れ物
    - id: web
      label: インターネット
      note: URLでアクセス
tips:
  - 公開設定を変えたら、ログインしていない状態でURLを開いて意図通りか確かめるとよい
  - 消えて困るデータは関数のローカルに置かず、最初からストレージかDBへ書く形にする
  - 小さいファイルが大量にあるときは、1件ごとの要求の手間を見積もってCDN併用を検討する
---

## 概要

クラウドストレージ(AWS S3、Google Cloud Storageなど)は、大量のファイル(画像、動画、バックアップ等)を保存するために設計されたサービス。従来の[ファイルシステム](/foundations/file-system-basics)のような階層的なディレクトリ構造ではなく、「バケット」という入れ物の中に「オブジェクト」をフラットに(あるいはキー名で疑似的なディレクトリのように)保存する、オブジェクトストレージという方式が主流。

## 基礎文法

```
バケット: my-app-assets
オブジェクトキー: images/2026/08/photo.png
```

- オブジェクトキーに`/`を含めることで、あたかもディレクトリ構造があるかのように見せられるが、実際には「単なる文字列のキー」であり、真の階層構造ではない
- 各オブジェクトはURLで直接アクセスできることが多く、静的なWebサイトやアセット配信の土台としても使われる

## つまずきやすい点

- サーバーレス関数(コンテナ)は実行のたびに新しい環境が起動するため、ローカルのファイルシステムに保存したデータは次の実行では消えている。永続化したいデータは必ずクラウドストレージやデータベースのような外部サービスに保存する必要がある
- バケットの公開範囲の設定を誤ると、機密情報を含むファイルが誰でもアクセスできる状態でインターネットに公開されてしまう事故が起こりうる。デフォルトでは非公開にし、必要な範囲だけを明示的に公開するのが安全な運用
- 大量の小さいファイルを扱う場合、1オブジェクトごとにAPIリクエストのオーバーヘッドがかかるため、単純なファイルシステムのように扱うと予想以上に遅くなることがある。用途に応じてCDNとの組み合わせ([CDNの基礎](/foundations/cdn-basics))を検討する

## 実装例(コード)

```bash
# AWS CLIでのアップロード例
aws s3 cp ./local-file.png s3://my-app-assets/images/2026/08/photo.png
```
