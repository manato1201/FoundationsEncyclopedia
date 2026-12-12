---
name: SSL/TLS証明書の基礎
category: IT知識
subcategory: セキュリティ
summary: サーバーの公開鍵とドメインとの対応を、信頼できる第三者(認証局)が保証する電子的な証明書。
operationSteps:
  - label: サーバーが証明書を提示する
    note: ドメイン名・公開鍵・発行者・有効期限を含む
  - label: ブラウザが認証局の署名を検証する
    note: 中間CAを経て信頼するルートまでつながるか、有効期限も含めて確かめる
  - label: ドメイン名が記載と一致するか確認する
  - label: 検証に成功すれば安全な通信を開始する
    note: いずれかに失敗するとブラウザが警告を表示する
visual:
  kind: sequence
  question: "ブラウザは、相手のサーバーが本物だと、どう確かめる?"
  legend:
    - { key: "issue", label: "CA の署名", tone: "violet", mark: "署" }
    - { key: "present", label: "証明書の提示", tone: "blue", mark: "→" }
    - { key: "check", label: "検証", tone: "amber", mark: "?" }
    - { key: "ok", label: "検証に成功", tone: "green", mark: "○" }
  actors:
    - { id: "ca", label: "認証局(CA)", note: "信頼できる第三者" }
    - { id: "server", label: "サーバー", note: "Web サイト" }
    - { id: "browser", label: "ブラウザ", note: "信頼する CA の一覧を持つ" }
  messages:
    - { id: "issue", from: "ca", to: "server", label: "署名つきで発行", note: "事前に、CA が証明書に署名してサーバーへ渡している", key: "issue" }
    - { id: "present", from: "server", to: "browser", label: "証明書を提示", note: "ドメイン名・公開鍵・発行者・有効期限・CA の署名", key: "present" }
    - { id: "sig", from: "browser", to: "browser", label: "CA の署名を検証", note: "中間CAを経て信頼するルートまでつながるか、有効期限も確かめる", key: "check" }
    - { id: "domain", from: "browser", to: "browser", label: "ドメイン名を照合", note: "接続先の名前が、証明書の記載と一致するか", key: "check" }
    - { id: "start", from: "browser", to: "server", label: "安全な通信を開始", note: "証明書で相手を確かめ、鍵交換で作った鍵で暗号化通信へ進む", key: "ok" }
  steps:
    - short: "提示"
      send: ["issue", "present"]
      verdict: "サーバーは、CA が署名した証明書をブラウザに見せる"
    - short: "署名の検証"
      send: ["sig"]
      verdict: "信頼する CA の署名かを、ブラウザが確かめる"
    - short: "ドメイン名"
      send: ["domain"]
      verdict: "証明書の名前が、いま接続している名前と合うかを確かめる"
    - short: "通信開始"
      send: ["start"]
      state: { browser: "ok", server: "ok" }
      verdict: "○ すべて通れば開始。どれかに失敗したら、ブラウザが警告を出す"
  summary: "証明書は、サーバーの公開鍵とドメインとの対応を、信頼できる CA の署名で保証する。署名のチェーン・有効期限・ドメイン名が合って、はじめて安全な通信を始める。"
tips:
  - HTTPS化したら、自動更新が動くかをcertbot renew --dry-runのようなテストで確かめるとよい。
  - 警告が出たら、署名・ドメイン名・有効期限のどれで失敗したかで確かめるとよい。
  - 自己署名証明書は開発環境のテストだけに留め、本番ではCA署名の証明書を使うとよい。
---

## 概要

SSL/TLS証明書は、Webサーバーが「そのドメインの管理者である」ことを証明するための電子的な証明書(DV証明書では、組織の身元や信頼性までは保証しない)。認証局(CA: Certificate Authority)と呼ばれる信頼された第三者機関が発行し、ブラウザはあらかじめ信頼するCAのリストを持っていて、そのCAが発行した証明書を検証する。

## 基礎文法

証明書に含まれる主な情報:

- 対象のドメイン名
- 公開鍵(通信の暗号化に使う)
- 発行者(どのCAが発行したか)
- 有効期限
- CAによるデジタル署名(証明書自体が改ざんされていないことの保証)

## つまずきやすい点

- 証明書の検証レベルにはドメイン認証(DV、ドメインの所有確認のみ)、組織認証(OV)、拡張検証(EV、組織の実在性まで厳密に確認)といった種類がある。「HTTPSであること」自体は、その組織の信頼性を保証するものではなく、あくまで通信経路の暗号化と、証明書記載のドメインとの一致を保証するもの
- 自己署名証明書(自分で作った、CAの署名を受けていない証明書)は、暗号化自体はできるが、ブラウザが「信頼できる第三者による保証」を確認できないため警告を表示する。開発環境でのテストには使えるが、本番環境での利用は推奨されない
- Let's Encryptのような無料の証明書発行サービスの普及により、HTTPS化のコストは大きく下がったが、証明書の自動更新の仕組みを設定し忘れると、有効期限切れによるサービス停止という運用上の事故が今でも起こりうる

## 実装例(コード)

```bash
# Let's Encrypt(certbot)で証明書を取得・自動更新設定する例
certbot certonly --nginx -d example.com
certbot renew --dry-run  # 自動更新が正しく機能するかテストする
```
