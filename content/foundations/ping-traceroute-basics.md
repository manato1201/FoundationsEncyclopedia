---
name: "pingとtracerouteの基礎"
category: IT知識
subcategory: "ネットワーク"
summary: "pingは相手に届くかと往復の時間を、tracerouteは相手までに通る経路を調べるコマンド。"
claim: "pingは届くかを、tracerouteはどこを通るかを調べる。"
operationSteps:
  - label: "調べたい相手を決める"
    note: "ホスト名またはIPアドレスを用意する"
  - label: "pingで届くかを確かめる"
    note: "相手に小さな確認の信号(ICMPのエコー)を送り、返事が来るかと、往復にかかった時間を測る"
  - label: "経路や遅れの場所を調べる(返事が来ないときも、遅いときも)"
    note: "tracerouteで、相手までに通るルーターを順に表示する"
  - label: "TTLを1ずつ増やして送る"
    note: "寿命(TTL)を1ずつ増やした信号を送ると、途中のルーターが順に自分の存在を返してくる"
  - label: "遅れや途切れの場所を探す"
    note: "どの区間で遅くなる、または返事が途切れるかを手がかりに、原因の場所を絞る"
quiz:
  - question: "tracerouteが、途中のルーターを順に調べられる理由として近いものはどれか"
    choices:
      - "TTL(寿命)を1ずつ増やした信号を送るから"
      - "相手のパスワードを読み取るから"
      - "ファイルを直接コピーするから"
    answer: 0
    explanation: "TTLが0になったルーターは信号を捨てて、自分の存在を返す。それを順に集めると経路が分かる。"
visual:
  kind: sequence
  question: "相手に届くか、どこを通るかを、どう調べる?"
  legend:
    - { key: "local", label: "手元の作業", tone: "gray", mark: "・" }
    - { key: "ping", label: "ping の信号", tone: "blue", mark: "P" }
    - { key: "ttl", label: "TTL を増やした信号", tone: "amber", mark: "T" }
    - { key: "reply", label: "返事", tone: "green", mark: "R" }
  actors:
    - { id: "pc", label: "手元の PC" }
    - { id: "r1", label: "ルーター 1" }
    - { id: "r2", label: "ルーター 2" }
    - { id: "dst", label: "相手", note: "example.com" }
  messages:
    - { id: "pick", from: "pc", to: "pc", label: "相手を決める", note: "ホスト名または IP アドレスを用意する", key: "local" }
    - { id: "echo", from: "pc", to: "dst", label: "ping: エコー要求", note: "小さな確認の信号(ICMP のエコー)", key: "ping" }
    - { id: "echoR", from: "dst", to: "pc", label: "エコー応答", note: "返事が来るかと、往復にかかった時間を測る", key: "reply" }
    - { id: "trace", from: "pc", to: "pc", label: "traceroute を実行", note: "返事が来ないときも、遅いときも、通る道を調べる", key: "local" }
    - { id: "t1", from: "pc", to: "r1", label: "TTL=1 の信号", key: "ttl" }
    - { id: "e1", from: "r1", to: "pc", label: "時間切れを通知", note: "TTL が 0 になった所で、ルーターが自分の存在を返す(ICMP)", key: "reply" }
    - { id: "t2", from: "pc", to: "r2", label: "TTL=2 の信号", key: "ttl" }
    - { id: "e2", from: "r2", to: "pc", label: "時間切れを通知", key: "reply" }
    - { id: "t3", from: "pc", to: "dst", label: "TTL=3 の信号", key: "ttl" }
    - { id: "fin", from: "dst", to: "pc", label: "相手の返事", note: "相手まで届いたので、道のりが分かった", key: "reply" }
    - { id: "find", from: "pc", to: "pc", label: "遅い・途切れる所を探す", note: "どの行で往復時間が増えるか、返事が途切れるかを見る", key: "local" }
  steps:
    - short: "相手を決める"
      send: ["pick"]
      verdict: "調べたい相手のホスト名か IP アドレスを用意する"
    - short: "ping"
      send: ["echo", "echoR"]
      verdict: "○ 返事が来れば届いている。往復の時間も分かる"
    - short: "経路を調べる"
      send: ["trace"]
      verdict: "返事が来ないときも遅いときも、どこで止まる・遅れるかを調べる"
    - short: "TTL を増やす"
      send: ["t1", "e1", "t2", "e2", "t3", "fin"]
      verdict: "TTL を 1 ずつ増やすと、途中のルーターが順に返事をする"
    - short: "場所を絞る"
      send: ["find"]
      verdict: "△ 「* * *」は、必ずしも故障ではない。何回か測って傾向を見る"
  summary: "ping は届くかと往復の時間を、traceroute は通るルーターを調べる。TTL(寿命)が 0 になったルーターが返事をする仕組みで、経路が分かる。"
tips:
  - つながらないときは、まずpingで届くか、次にtracerouteでどこまで進むかの順に確かめるとよい
  - pingに応答がなくても相手が止まっていると決めつけず、別の方法でも確かめる
  - 遅さの判断は1回の往復時間で決めず、複数回測って傾向を確かめる
---

## 概要

**ping**は、相手のコンピューターに小さな確認の信号を送り、返事が届くかと、往復にかかった時間を調べる。**traceroute**は、相手までに通るルーターを順に表示する。通信がつながらない、遅いといったときの、最初の切り分けに使う。

## 基礎文法

| コマンド | わかること | 例 |
| --- | --- | --- |
| ping | 届くか・往復の時間 | `ping -c 4 example.com` |
| traceroute(Windowsは tracert) | 相手までに通る経路 | `traceroute example.com` |

## つまずきやすい点

- pingの返事がないからといって、相手が止まっているとは限らない。セキュリティの設定で、pingに応答しない機器もある
- tracerouteで「* * *」と出る行は、その機器が応答しないという意味で、必ずしも故障ではない
- 往復の時間は、そのときの混み具合で変わる。1回の値ではなく、何回か測って傾向を見る

## 実装例(コード)

```bash
ping -c 4 example.com
traceroute example.com   # Windowsでは tracert example.com
```
