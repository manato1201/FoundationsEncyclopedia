---
name: CDNの基礎
category: IT知識
subcategory: ネットワーク
summary: コンテンツを世界中のサーバーに複製し、利用者から地理的に近い場所から配信することで速度を向上させる仕組み。
operationSteps:
  - label: 利用者がコンテンツを要求する
  - label: 最寄りのエッジサーバーへ振り分けられる
    note: DNSの仕組みにより地理的に近いサーバーが選ばれる
  - label: キャッシュがあれば即座に返す
    note: キャッシュヒット
  - label: なければオリジンから取得しキャッシュする
    note: キャッシュミス(ヒットとは別ケース)。保存後は、期限内なら次回以降エッジから直接返せるようになる
visual:
  kind: sequence
  question: "遠くのサーバーに行かずにコンテンツを受け取れるのは、どんなとき?"
  legend:
    - { key: "local", label: "手元の処理", tone: "gray", mark: "・" }
    - { key: "ask", label: "問い合わせ・要求", tone: "blue", mark: "?" }
    - { key: "hit", label: "ヒット", tone: "green", mark: "H" }
    - { key: "miss", label: "ミス", tone: "amber", mark: "M" }
  actors:
    - { id: "user", label: "利用者", note: "ブラウザ" }
    - { id: "dns", label: "DNS", note: "近いエッジを案内" }
    - { id: "edge", label: "エッジ", note: "最寄りのサーバー" }
    - { id: "origin", label: "オリジン", note: "本来の置き場所" }
  messages:
    - { id: "want", from: "user", to: "user", label: "コンテンツを要求", note: "画像・動画・JS など", key: "local" }
    - { id: "q", from: "user", to: "dns", label: "名前を問い合わせ", key: "ask" }
    - { id: "a", from: "dns", to: "user", label: "近いエッジの IP", note: "近いサーバーへ案内", key: "ask" }
    - { id: "get", from: "user", to: "edge", label: "コンテンツを要求", key: "ask" }
    - { id: "hit", from: "edge", to: "user", label: "キャッシュから返す", note: "保存があるとき", key: "hit" }
    - { id: "fetch", from: "edge", to: "origin", label: "取りに行く", note: "保存がないとき", key: "miss" }
    - { id: "body", from: "origin", to: "edge", label: "コンテンツ", key: "miss" }
    - { id: "store", from: "edge", to: "edge", label: "キャッシュに保存", note: "次回からエッジが返せる", key: "miss" }
    - { id: "back", from: "edge", to: "user", label: "コンテンツを返す", key: "miss" }
  steps:
    - short: "要求"
      send: ["want"]
      verdict: "利用者は、コンテンツを要求するだけ"
    - short: "最寄りのエッジ"
      send: ["q", "a", "get"]
      verdict: "DNS の仕組みで、近いエッジサーバーへ振り分けられる"
    - short: "ヒット"
      send: ["hit"]
      state: { edge: "hit" }
      verdict: "○ 保存があれば(キャッシュヒット)、エッジだけで即答する"
    - short: "ミス(別ケース)"
      send: ["fetch", "body", "store", "back"]
      state: { edge: "miss" }
      verdict: "△ 別の要求で保存がなければ(キャッシュミス)オリジンまで往復する。保存後は、期限内なら次回からヒットになる"
  summary: "利用者に近いエッジが、保存したコンテンツを返す。なければオリジンから取り、保存してから返す。"
tips:
  - 静的ファイルを更新したら、ファイル名を変えるかパージして、TTL切れ待ちで古い内容が配られないようにするとよい
  - ログイン後のページなど利用者ごとに違う応答は、キャッシュ対象から外れているか公開前に確かめる
  - 表示が遅いときは、エッジでヒットしているかミスでオリジンまで往復しているかをまず確かめる
---

## 概要

CDN(Content Delivery Network)は、画像・動画・JavaScriptファイルのようなコンテンツを、世界各地に分散配置されたサーバー(エッジサーバー)にキャッシュし、利用者から地理的・ネットワーク的に近いサーバーから配信する仕組み。オリジンサーバー(コンテンツの本来の置き場所)への負荷を減らしつつ、読み込み速度を向上させる。

## 基礎文法

CDN経由でのコンテンツ配信の流れ:

1. 利用者がコンテンツを要求する
2. DNSの仕組みにより、利用者から最も近いエッジサーバーへ振り分けられる
3. エッジサーバーにキャッシュがあればそれを返す(キャッシュヒット)
4. なければオリジンサーバーへ取りに行き、以降のリクエストのためにキャッシュしてから返す(キャッシュミス)

## つまずきやすい点

- CDN経由でキャッシュされたコンテンツを更新した際、キャッシュの有効期限(TTL)が切れるまで古い内容が配信され続けることがある。緊急の修正を反映したい場合は、CDN側でキャッシュの無効化(パージ)を明示的に行う必要がある
- 全てのコンテンツがCDNキャッシュに向いているわけではない。ユーザーごとに異なる動的なコンテンツ(個人のマイページ等)を安易にキャッシュすると、別のユーザーの情報が誤って表示される深刻な事故につながることがある
- CDNは静的アセットの配信だけでなく、DDoS攻撃の緩和やWAF(Webアプリケーションファイアウォール)のような機能を併せ持つことも多く、単なる「速度向上のための仕組み」以上の役割を担うことがある

## 実装例(コード)

```
Cache-Control: public, max-age=31536000, immutable
```
