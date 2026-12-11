---
name: "MACアドレスとARPの基礎"
category: IT知識
subcategory: "ネットワーク"
summary: "同じネットワークの中では、IPアドレスからMACアドレスを調べて(ARP)、機器へ直接届ける。"
claim: "ARPは、IPアドレスに対応するMACアドレスを、同じネットワークの中で調べる。"
operationSteps:
  - label: "宛先のIPアドレスを確認する"
    note: "同じネットワークの機器へ送りたいときは、IPアドレスだけでなく、MACアドレスが必要になる"
  - label: "ARP要求をみんなに送る"
    note: "「このIPアドレスの持ち主は誰か」と、同じネットワークの全員へ問いかける(ブロードキャスト)"
  - label: "持ち主が答える"
    note: "該当の機器だけが、自分のMACアドレスを返信する"
  - label: "対応表に保存する"
    note: "IPとMACの対応を、ARPテーブル(キャッシュ)に一時的に保存する"
  - label: "MACアドレスを宛先にして送る"
    note: "以降は、保存した対応を使って、機器へ直接届ける"
quiz:
  - question: "ARPが調べるものはどれか"
    choices:
      - "IPアドレスに対応するMACアドレス"
      - "ドメイン名に対応するIPアドレス"
      - "パスワード"
    answer: 0
    explanation: "ドメイン名からIPアドレスを調べるのはDNS。ARPは、IPからMACを調べる。"
visual:
  kind: sequence
  question: "IP アドレスしか知らない相手に、どうやって届ける?"
  legend:
    - { key: "local", label: "手元の処理", tone: "gray", mark: "・" }
    - { key: "ask", label: "ARP 要求(全員へ)", tone: "blue", mark: "?" }
    - { key: "answer", label: "ARP 応答(持ち主だけ)", tone: "green", mark: "MAC" }
    - { key: "known", label: "MAC を知っている", tone: "amber", mark: "表" }
    - { key: "data", label: "データ(MAC 宛て)", tone: "violet", mark: "→" }
  actors:
    - { id: "a", label: "機器 A", note: "192.168.1.10" }
    - { id: "b", label: "機器 B", note: "192.168.1.20(持ち主)" }
    - { id: "c", label: "機器 C", note: "192.168.1.30" }
  messages:
    - { id: "need", from: "a", to: "a", label: "宛先 IP を確認", note: "MAC アドレスは、まだ知らない", key: "local" }
    - { id: "reqB", from: "a", to: "b", label: "192.168.1.20 は誰?", note: "ARP 要求(全員に届く)", key: "ask" }
    - { id: "reqC", from: "a", to: "c", label: "192.168.1.20 は誰?", note: "C にも届く", key: "ask" }
    - { id: "ignoreC", from: "c", to: "c", label: "自分ではない", note: "IP が違うので答えない", key: "local" }
    - { id: "reply", from: "b", to: "a", label: "私の MAC はこれ", note: "持ち主だけが答える", key: "answer" }
    - { id: "save", from: "a", to: "a", label: "ARP テーブルに保存", note: "対応を一時的に覚える", key: "local" }
    - { id: "send", from: "a", to: "b", label: "データ(宛先は B の MAC)", note: "聞き直さずに届く", key: "data" }
  steps:
    - short: "宛先 IP"
      send: ["need"]
      verdict: "同じネットワークへ送るには、IP に加えて MAC アドレスが要る"
    - short: "ARP 要求"
      send: ["reqB", "reqC"]
      verdict: "MAC を知らないので、同じネットワークの全員に聞く"
    - short: "持ち主が答える"
      send: ["ignoreC", "reply"]
      verdict: "○ 答えるのは持ち主の B だけ。返事は A へ直接返る"
    - short: "対応表に保存"
      send: ["save"]
      state: { a: "known" }
      verdict: "IP と MAC の対応は、ARP テーブル(一時的な表)に残る"
    - short: "MAC で送る"
      send: ["send"]
      verdict: "○ 保存した対応で、機器へ直接届く"
  summary: "ARP は同じネットワークの中だけで使う。IP から MAC を全員に聞き、持ち主の返事を ARP テーブルに保存して使う。"
tips:
  - 同一ネットワーク内の相手に届かないときは、arp -aでIPとMACの対応が正しい相手を指しているか確かめる
  - 機器を入れ替えた直後の不安定さは、古い対応が残っている可能性を疑い、しばらく置いてから再確認するとよい
  - 外のネットワーク宛てで調べる相手は宛先機器ではなくゲートウェイなので、切り分けではそのMACを確かめる
---

## 概要

機器のネットワークカードには、固有の**MACアドレス**がある。同じネットワークの中では、通信の宛先はMACアドレスで決まる。そこで、IPアドレスからMACアドレスを調べる仕組みが**ARP**(Address Resolution Protocol)。

## 基礎文法

| 用語 | 意味 |
| --- | --- |
| MACアドレス | ネットワーク機器ごとの識別番号(同じネットワークの中で使う) |
| IPアドレス | ネットワークをまたいで使う住所 |
| ARPテーブル | IPとMACの対応を保存した一時的な表 |

## つまずきやすい点

- ARPが使われるのは、同じネットワークの中だけ。ほかのネットワークへ送るときは、ルーター(ゲートウェイ)のMACアドレスを調べる
- ARPの返事には認証がないため、偽の返事で通信を乗っ取る攻撃(ARPスプーフィング)がある
- ARPテーブルは、一定時間で消える。機器を入れ替えたあと、しばらく通信が不安定になる場合がある

## 実装例(コード)

```bash
arp -a   # 保存されているIPとMACの対応を表示する
```
