---
name: "ファイアウォールの基礎"
category: IT知識
subcategory: "ネットワーク"
summary: "通信の送り元・宛先・ポートなどをルールで見て、通すか止めるかを決める仕組み。"
claim: "ファイアウォールは、ルールに合う通信だけを通す。"
operationSteps:
  - label: "通信がファイアウォールに届く"
    note: "ネットワークの出入り口で、通信がルールの確認を受ける"
  - label: "ルールを上から順に照らす"
    note: "送り元・宛先のアドレス、ポート、プロトコルを、ルールと比べる"
  - label: "合うルールの動作を実行する"
    note: "許可(通す)または拒否(止める)の、決められた動作を実行する"
  - label: "どれにも合わなければ既定の動作"
    note: "既定では、許可したもの以外を止める設定(既定拒否)が安全"
  - label: "ログを確認する"
    note: "止めた通信や通した通信の記録を見て、設定の過不足を直す"
quiz:
  - question: "安全な既定の設定として近いものはどれか"
    choices:
      - "許可したもの以外を止める(既定拒否)"
      - "すべて通す"
      - "ルールを書かない"
    answer: 0
    explanation: "必要なものだけを許可し、それ以外を止めるのが、基本の考え方。"
visual:
  kind: zones
  question: "ファイアウォールは、3 つの通信をどう扱う?"
  legend:
    - { key: "wait", label: "届いた", tone: "gray", mark: "・" }
    - { key: "check", label: "ルールと照合中", tone: "amber", mark: "?" }
    - { key: "allow", label: "通した", tone: "green", mark: "○" }
    - { key: "deny", label: "止めた", tone: "pink", mark: "×" }
  zones:
    - { id: "out", label: "外部", note: "インターネット側" }
    - { id: "fw", label: "ファイアウォール", note: "許可: TCP 22・443 / それ以外は止める" }
    - { id: "inn", label: "内側", note: "守るサーバー" }
  items:
    - { id: "p443", label: "宛先ポート 443(HTTPS)" }
    - { id: "p22", label: "宛先ポート 22(SSH)" }
    - { id: "p23", label: "宛先ポート 23(Telnet)" }
  steps:
    - short: "届く"
      place: { p443: "out", p22: "out", p23: "out" }
      state: { p443: "wait", p22: "wait", p23: "wait" }
      verdict: "3 つの通信が、ネットワークの出入り口に届く"
    - short: "ルール照合"
      place: { p443: "fw", p22: "fw", p23: "fw" }
      state: { p443: "check", p22: "check", p23: "check" }
      highlight: ["p443", "p22", "p23"]
      zoneFocus: ["fw"]
      verdict: "送り元・宛先・ポート・プロトコルを、ルールと上から順に比べる"
    - short: "動作を実行"
      place: { p443: "inn", p22: "inn" }
      state: { p443: "allow", p22: "allow" }
      highlight: ["p443", "p22"]
      verdict: "○ 許可のルールに合った 2 つは、内側へ通る"
    - short: "既定の動作"
      state: { p23: "deny" }
      highlight: ["p23"]
      zoneFocus: ["fw"]
      verdict: "× どのルールにも合わない 23 番は、既定の動作(拒否)で止まる"
    - short: "ログ"
      highlight: ["p443", "p22", "p23"]
      zoneFocus: ["fw"]
      verdict: "通した・止めた記録を見て、ルールの過不足を直す"
  summary: "ルールに合う通信だけを通し、それ以外は既定で止める(既定拒否)。記録を見て、設定を見直す。"
tips:
  - 許可ルールを足す前に、そのポートが本当に必要か棚卸しし、不要なものは閉じたままにするとよい
  - 通るはずの通信が止まるときは、ルールの並び順で先に合う拒否がないか上から確かめる
  - 設定変更後は、許可したポートへ実際に接続できるかと、閉じたポートが閉じているかの両方を確かめる
---

## 概要

**ファイアウォール**は、ネットワークを通る通信を、決めたルールに照らして、通すか止めるかを判断する仕組み。外からの不要なアクセスを防ぐ、内側から外への通信を制限する、といった目的で使う。

## 基礎文法

| ルールの要素 | 例 |
| --- | --- |
| 送り元・宛先 | 特定のIPアドレスの範囲 |
| ポート | 80(HTTP)・443(HTTPS)・22(SSH) |
| 動作 | 許可 / 拒否 |

## つまずきやすい点

- 必要のないポートを開けたままにしない。使うものだけを許可する(最小権限)
- ルールの順序で、結果が変わる場合がある。上から順に評価され、最初に合ったものが使われる製品が多い
- ファイアウォールを設定しても、アプリ自身の脆弱性は防げない。ほかの対策と組み合わせる

## 実装例(コード)

```bash
# Linux(ufw)の例: SSHとHTTPSだけを許可して、有効にする
sudo ufw allow 22/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```
