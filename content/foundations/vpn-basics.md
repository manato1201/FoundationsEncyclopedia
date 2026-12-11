---
name: "VPNの基礎"
category: IT知識
subcategory: "ネットワーク"
summary: "インターネットの上に暗号化した専用の通り道を作り、離れた場所のネットワークにつなぐ仕組み。"
claim: "VPNは、通信を暗号化した通り道に包んで、離れたネットワークへ届ける。"
operationSteps:
  - label: "VPNサーバーへ接続する"
    note: "手元の機器が、VPNサーバーとの間で、本人確認と暗号化の取り決めを行う"
  - label: "暗号化した通り道ができる"
    note: "手元の機器とVPNサーバーの間の通信が、暗号化されて包まれる"
  - label: "通信がVPNサーバーを通る"
    note: "目的の通信が、VPNサーバーを経由して送られる"
  - label: "社内などのネットワークにつながる"
    note: "VPNサーバーの先にあるネットワークの資源を、手元から使える"
  - label: "切断すると通り道が閉じる"
    note: "接続を切ると、通信は通常の経路に戻る"
quiz:
  - question: "VPNで暗号化されるのはどの区間か"
    choices:
      - "手元の機器からVPNサーバーまで"
      - "世界中のすべての通信"
      - "相手のWebサイトの内部"
    answer: 0
    explanation: "暗号化の対象は、VPNの通り道の部分。VPNサーバーから先は、別の保護が要る。"
visual:
  kind: graph
  question: "VPN で暗号化されるのは、どの区間?"
  legend:
    - { key: "auth", label: "本人確認・取り決め", tone: "amber", mark: "?" }
    - { key: "tunnel", label: "暗号化された通り道", tone: "green", mark: "暗" }
    - { key: "plain", label: "暗号化の外(通常の経路)", tone: "blue", mark: "外" }
    - { key: "closed", label: "閉じた", tone: "gray", mark: "×" }
  nodes:
    - { id: "dev", label: "手元の機器", x: 10, y: 50 }
    - { id: "net", label: "ネット", x: 40, y: 50 }
    - { id: "vpn", label: "VPN", x: 70, y: 20 }
    - { id: "lan", label: "社内", x: 92, y: 20 }
    - { id: "web", label: "Web", x: 70, y: 80, hidden: true }
  edges:
    - { from: "dev", to: "net" }
    - { from: "net", to: "vpn" }
    - { from: "vpn", to: "lan" }
    - { from: "net", to: "web", hidden: true }
  steps:
    - short: "接続"
      nodes: { dev: "auth", vpn: "auth" }
      edges: { "dev>net": "auth", "net>vpn": "auth" }
      focus: ["dev", "vpn"]
      verdict: "手元の機器と VPN サーバーが、本人確認と暗号化の取り決めをする"
    - short: "通り道"
      nodes: { dev: "tunnel", vpn: "tunnel" }
      edges: { "dev>net": "tunnel", "net>vpn": "tunnel" }
      verdict: "○ 手元と VPN サーバーの間が、暗号化されて包まれる"
    - short: "VPN を通る"
      notes: { dev: "通信を送る", vpn: "受け取って取り出す" }
      focus: ["dev", "vpn"]
      verdict: "目的の通信が、通り道を通って VPN サーバーへ届く"
    - short: "社内へ"
      nodes: { lan: "plain" }
      edges: { "vpn>lan": "plain" }
      notes: { dev: "", vpn: "", lan: "資源を使える" }
      focus: ["lan"]
      verdict: "△ 社内の資源を手元から使える。暗号化されるのは、VPN サーバーまで"
    - short: "切断"
      nodes: { dev: "plain", vpn: "closed", lan: "closed", web: "plain" }
      edges: { "dev>net": "plain", "net>vpn": "closed", "vpn>lan": "closed", "net>web": "plain" }
      notes: { dev: "通常の経路", vpn: "", lan: "" }
      verdict: "通り道が閉じ、通信は通常の経路に戻る"
  summary: "VPN は、共有の回線の上に、暗号化した通り道を作る。暗号化されるのは手元から VPN サーバーまでで、その先は別の保護が要る。匿名になる仕組みではない。"
tips:
  - 速度が落ちるときは、全通信をVPNに通す設定か、必要な通信だけを通す設定か確かめるとよい
  - VPN接続中でも、サーバーから先の通信は別途HTTPSなどで守られているか確かめる
  - 匿名化が目的の場合は、VPN提供者には通信が見える点を踏まえて手段が合っているか確かめる
---

## 概要

**VPN**(Virtual Private Network)は、インターネットのような共有の回線の上に、暗号化した仮想の専用線を作る仕組み。外出先から社内ネットワークへ安全につなぐ、拠点どうしをつなぐ、といった用途に使われる。

## 基礎文法

| 種類 | 内容 |
| --- | --- |
| リモートアクセス型 | 個人の機器から、会社などのネットワークへつなぐ |
| 拠点間型 | 拠点のネットワークどうしをつなぐ |
| スプリットトンネル | 一部の通信だけをVPN経由にする設定 |

## つまずきやすい点

- VPNは、匿名になる仕組みではない。通信の相手からは、VPNサーバー側の情報が見えるが、VPNの提供者には通信が見える
- すべての通信をVPNに通すと、速度が落ちる場合がある。必要な通信だけを通す設定もある
- 暗号化されるのは、手元からVPNサーバーまで。サーバーから先の通信は、別途の保護が必要

## 実装例(コード)

```bash
# WireGuardの例: 設定ファイルを使って接続する(設定の内容は環境による)
sudo wg-quick up wg0
```
