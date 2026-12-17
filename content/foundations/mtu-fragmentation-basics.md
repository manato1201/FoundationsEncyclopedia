---
name: MTUとフラグメンテーションの基礎
category: IT知識
subcategory: ネットワーク
summary: 経路が一度に運べる大きさ(MTU)を超えたパケットが、分割できる場合は断片に割られ受信側で組み立て直される仕組み。
operationSteps:
  - label: 大きなデータを送ろうとする
    note: 例として4000バイトのIPペイロードを送る
  - label: 経路のMTUに収まらない
    note: 一般的なイーサネットのMTUは1500バイト
  - label: MTUに収まる大きさへ分割する
    note: 各断片に元のパケットの位置情報が付く
  - label: 受信側で組み立て直す
    note: 断片が1つでも欠けると全体が使えなくなる
visual:
  kind: bars
  question: "4000バイトのデータは、MTU 1500の経路をどう通るのか?"
  legend:
    - { key: done, label: "復元できた", tone: green, mark: "✓" }
  unit: バイト
  scaleLabel: "IPペイロードの大きさ(ヘッダ20バイトは別)"
  max: 4000
  bars:
    - { id: whole, label: "元のデータ", tone: blue }
    - { id: frag1, label: "断片1", tone: green }
    - { id: frag2, label: "断片2", tone: cyan }
    - { id: frag3, label: "断片3", tone: violet }
  steps:
    - short: "4000バイト送る"
      values: { whole: 4000, frag1: 0, frag2: 0, frag3: 0 }
      labels: { whole: "4000", frag1: "分割前", frag2: "分割前", frag3: "分割前" }
      verdict: "送りたいIPペイロードは4000バイト"
    - short: "MTUに収まらない"
      values: { whole: 4000, frag1: 0, frag2: 0, frag3: 0 }
      focus: [whole]
      callout: { value: "1500", label: "一般的なMTU" }
      verdict: "× 1つのパケットとしては、MTU 1500バイトの経路を通れない"
    - short: "3つに分割"
      values: { whole: 0, frag1: 1480, frag2: 1480, frag3: 1040 }
      labels: { whole: "分割済み", frag1: "1480", frag2: "1480", frag3: "1040" }
      verdict: "ヘッダ20バイトを引いた1480バイトずつに分け、残り1040バイトが最後の断片になる"
    - short: "組み立て直す"
      values: { whole: 4000, frag1: 1480, frag2: 1480, frag3: 1040 }
      labels: { whole: "4000に復元", frag1: "1480 → 復元へ", frag2: "1480 → 復元へ", frag3: "1040 → 復元へ" }
      state: { whole: done }
      focus: [whole]
      verdict: "○ 受信側が位置情報を見て断片1〜3を並べ直し、元の4000バイトに戻す。断片が欠けると全体を捨てる"
  summary: "MTUを超えたパケットは断片に割られ、受信側で復元される。割らずに済む大きさで送るのが基本である。"
tips:
  - 小さい通信は通るのに大きい転送だけ止まるときは、MTUまわりの問題を疑う
  - VPNやトンネルを通すと実質のMTUが小さくなるので、設定値の見直しが要ることがある
  - 断片化に頼るより、経路に合った大きさで送る方が効率も信頼性もよい
---

## 概要

ネットワークの各区間には、一度に運べるパケットの大きさの上限がある。これをMTU(Maximum Transmission Unit)と呼ぶ。一般的なイーサネットでは1500バイトである。これを超えるIPパケットは、フラグメンテーションと呼ばれる分割を受けて運ばれ、受信側で組み立て直される。

## 仕組み

図の例で計算する。送りたいIPペイロードが4000バイト、経路のMTUが1500バイト、IPヘッダが20バイト(オプションなし)とする。

1. 1パケットに載せられるデータは1500-20=1480バイトまで
2. 4000バイトは1480+1480+1040の3断片に割られる。各断片には、元のパケットのどの位置かを示す情報が付く
3. 受信側は断片を集めて元の4000バイトに復元する

IPv4では、分割禁止(DF)が指定されていなければ途中のルーターが分割することもあるが、IPv6では途中のルーターは分割せず、大きすぎるパケットは「小さくして送り直せ」という通知(Packet Too Big)を返し、送信元が大きさを調整する。経路全体で通る最大値を探る仕組みを経路MTU探索と呼ぶ。

TCPでは通常、接続時にMSS(1セグメントに載せるデータ量)を交渉し、分割が起きない大きさで送る。MTU 1500、IPヘッダ20、TCPヘッダ20なら、MSSは1460バイトが典型である。

## つまずきやすい点

- よくある誤解: 「分割されても問題ない」。断片が1つでも失われると、パケット全体が復元できない。TCPなど再送する方式では丸ごと再送になる。断片が多いほど、どれかを失う確率も上がる
- MTUは経路の区間ごとに違い、最も小さい区間が全体の上限になる。VPNやPPPoEなどのトンネル・カプセル化を挟むと、その分だけ実質の上限が小さくなる
- 「小さいリクエストは通るのに、大きい応答だけ途中で止まる」はMTU問題の典型症状である。経路MTU探索の通知がファイアウォールで遮断されると、送信側が気づけずに止まり続ける
- MTUとMSSを取り違えやすい。MTUはIPパケット全体、MSSはTCPデータ部分だけの大きさである

## 実装例(コード)

分割の計算は単純な割り算で確かめられる。

```python
payload = 4000      # 送りたいIPペイロード
mtu = 1500          # 経路のMTU
header = 20         # IPv4ヘッダ(オプションなし)
per_fragment = mtu - header   # 1480

fragments = []
remaining = payload
while remaining > 0:
    take = min(per_fragment, remaining)
    fragments.append(take)
    remaining -= take

print(fragments)        # [1480, 1480, 1040]
print(sum(fragments))   # 4000
```

## まとめ

MTUは区間ごとに決まるパケットの上限で、超えた分は分割と復元で運ばれる。ただし分割は損失に弱いため、実務ではMSS交渉や経路MTU探索によって、割らずに済む大きさで送ることが基本になる。
