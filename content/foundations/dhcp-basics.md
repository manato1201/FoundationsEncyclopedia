---
name: DHCPの基礎(IPアドレスの自動割り当て)
category: IT知識
subcategory: ネットワーク
summary: 機器がネットワークにつながると、IPアドレスなどの設定を自動で受け取る仕組み。
claim: "DHCPは、つないだ機器へIPアドレスを自動で貸し出す。"
operationSteps:
  - label: 機器が設定を探す
    note: ネットワークにつながった機器が、DHCPサーバーに向けて「設定がほしい」と呼びかける(Discover)
  - label: サーバーが候補を示す
    note: DHCPサーバーが、貸し出せるIPアドレスなどの設定を提案する(Offer)
  - label: 機器が使うと伝える
    note: 機器が、提案された設定を使いたいと返す(Request)
  - label: サーバーが貸し出しを確定する
    note: サーバーが確定の返事を送る(Ack)。IPアドレス、サブネットマスク、ゲートウェイ、DNSなどが設定される
  - label: 期限が来たら更新する
    note: アドレスには貸出期間(リース)がある。期限が近づくと、機器が更新を依頼する
quiz:
  - question: "DHCPで自動的に設定される情報として適切なものはどれか"
    choices:
      - "IPアドレスやゲートウェイなどのネットワーク設定"
      - "Webページの内容"
      - "パスワード"
    answer: 0
    explanation: "DHCPは、IPアドレス・サブネットマスク・ゲートウェイ・DNSサーバーなどを自動で配る。"
visual:
  kind: sequence
  question: "つないだだけの機器は、どうやって IP アドレスを手に入れる?"
  legend:
    - { key: "dora", label: "貸し出しのやり取り", tone: "blue", mark: "D" }
    - { key: "ok", label: "貸し出しの確定", tone: "green", mark: "✓" }
    - { key: "local", label: "機器の処理", tone: "gray", mark: "・" }
    - { key: "renew", label: "更新", tone: "amber", mark: "↻" }
    - { key: "leased", label: "アドレスを借りている", tone: "violet", mark: "借" }
  actors:
    - { id: "device", label: "機器", note: "つないだばかり" }
    - { id: "server", label: "DHCP サーバー", note: "家庭ではルーターのことが多い" }
  messages:
    - { id: "discover", from: "device", to: "server", label: "Discover", note: "設定がほしいと、ネットワークへ呼びかける", key: "dora" }
    - { id: "offer", from: "server", to: "device", label: "Offer", note: "貸し出せる IP アドレスなどを提案する", key: "dora" }
    - { id: "request", from: "device", to: "server", label: "Request", note: "提案された設定を使いたいと伝える", key: "dora" }
    - { id: "ack", from: "server", to: "device", label: "Ack", note: "貸し出しを確定。IP・サブネットマスク・ゲートウェイ・DNS・貸出期間を伝える", key: "ok" }
    - { id: "apply", from: "device", to: "device", label: "設定を適用", note: "IP アドレスなどが、機器に設定される", key: "local" }
    - { id: "renew", from: "device", to: "server", label: "更新を依頼", note: "貸出期間(リース)の期限が近づいたとき", key: "renew" }
    - { id: "renewAck", from: "server", to: "device", label: "Ack", note: "期限が延びる", key: "renew" }
  steps:
    - short: "Discover"
      send: ["discover"]
      verdict: "機器は、まだ自分の IP を持たない。サーバーを探して呼びかける"
    - short: "Offer"
      send: ["offer"]
      verdict: "サーバーが、貸し出せる設定を提案する"
    - short: "Request"
      send: ["request"]
      verdict: "機器が、提案された設定を使いたいと返す"
    - short: "Ack"
      send: ["ack", "apply"]
      state: { device: "leased" }
      verdict: "○ サーバーが確定し、機器に IP アドレスなどが設定される"
    - short: "更新"
      send: ["renew", "renewAck"]
      verdict: "貸出期間には期限がある。期限が近づくと、機器が更新を頼む"
  summary: "Discover・Offer・Request・Ack の 4 つ(頭文字から DORA)で、IP アドレスなどを自動で借りる。アドレスには期限があり、更新しないと変わることがある。"
tips:
  - サーバーのアドレスが時々変わる場合は、手動固定かDHCPの予約に切り替えてリース切れの影響を断つとよい
  - つながらない機器は、ipconfig /allでIP・ゲートウェイ・DNSが配られているか最初に確かめる
  - ルーターを増設したら、DHCPサーバー役がネットワーク内に2台いないか確かめる
---

## 概要

DHCP(Dynamic Host Configuration Protocol)は、ネットワークにつながった機器へ、IPアドレスなどの設定を自動で割り当てる仕組み。家庭のルーターは、DHCPサーバーの役割を持つことが多い。手で設定する手間と、アドレスの重複を避けられる。

## 基礎文法

やり取りは4つの段階で行われ、頭文字から「DORA」と呼ばれることがある。

| 段階 | 向き | 意味 |
| --- | --- | --- |
| Discover | 機器 → サーバー | 設定を探す |
| Offer | サーバー → 機器 | 貸し出す設定を提案する |
| Request | 機器 → サーバー | 提案された設定を使いたいと伝える |
| Ack | サーバー → 機器 | 貸し出しを確定する |

## つまずきやすい点

- 貸し出されるアドレスには**期限(リース)**がある。同じ機器でも、期限が切れるとアドレスが変わることがある
- サーバーなどアドレスを変えたくない機器には、固定のIPアドレスを手で設定するか、DHCPの予約機能を使う
- 同じネットワークにDHCPサーバーが複数あると、設定が食い違うことがある。1つのネットワークでは、役割を整理しておく

## 実装例(コード)

```bash
# 現在のIPアドレスなどの設定を確認する(Windows)
ipconfig /all
```
