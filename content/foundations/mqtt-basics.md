---
name: MQTTの基礎(発行と購読)
category: IT知識
subcategory: ネットワーク
summary: 送信側と受信側が直接つながらず、ブローカーとトピックを介してメッセージを受け渡す軽量な通信方式。
operationSteps:
  - label: 受信側がトピックを購読する
    note: ブローカーへ「この話題が来たら教えて」と登録する
  - label: 送信側がトピックへ発行する
    note: 相手の宛先ではなく、話題の名前を指定して送る
  - label: ブローカーが購読者へ配る
    note: トピックが一致する購読者全員へ届ける
  - label: QoSで届け方を選ぶ
    note: 多少落としてもよいか、確実に届けたいかを指定する
visual:
  kind: graph
  directed: true
  question: "センサーの温度は、だれを経由してアプリに届くのか?"
  legend:
    - { key: pub, label: "発行した", tone: blue, mark: "発" }
    - { key: broker, label: "仲介する", tone: violet, mark: "仲" }
    - { key: got, label: "受け取った", tone: green, mark: "受" }
    - { key: wait, label: "購読して待つ", tone: amber, mark: "待" }
  nodes:
    - { id: sensor, label: "センサー", x: 10, y: 50 }
    - { id: broker, label: "ブローカー", x: 50, y: 50 }
    - { id: app, label: "アプリ", x: 90, y: 25 }
    - { id: logger, label: "記録係", x: 90, y: 75 }
  edges:
    - { from: sensor, to: broker }
    - { from: broker, to: app }
    - { from: broker, to: logger }
  steps:
    - short: "購読する"
      nodes: { app: wait, logger: wait, broker: broker }
      notes: { app: "home/+/temp", logger: "home/#" }
      verdict: "アプリと記録係が先にブローカーへ購読を登録する。センサーとは直接つながらない"
    - short: "発行する"
      nodes: { sensor: pub }
      edges: { "sensor>broker": pub }
      notes: { sensor: "home/living/temp = 24.5" }
      verdict: "センサーは宛先ではなくトピック名を指定して、ブローカーへ発行する"
    - short: "ブローカーが配る"
      nodes: { broker: broker, app: got, logger: got }
      edges: { "broker>app": got, "broker>logger": got }
      notes: { app: "24.5℃", logger: "記録した" }
      verdict: "○ トピックが一致する購読者全員へ配られる。購読者を増やしてもセンサーは無変更"
    - short: "QoSを選ぶ"
      nodes: { sensor: pub, app: got }
      notes: { sensor: "QoS 1", app: "確認応答を返す" }
      verdict: "QoS 1は少なくとも1回届ける約束で、重複がありうる。確実さと手間の交換になる"
  summary: "MQTTはブローカーとトピックを介す発行・購読型。送信側は受信者を知らなくてよく、受信側の追加も自由である。"
tips:
  - トピック名は階層をそろえて設計すると、ワイルドカードでまとめて購読しやすくなる
  - QoS 1では同じメッセージが重複して届く前提で、受信側を冪等に作る
  - ブローカーへの接続には認証とTLSを使い、誰でも発行できる状態にしない
---

## 概要

MQTTは、IoT機器などでよく使われる軽量なメッセージングの仕組みである。送信側(発行者)と受信側(購読者)は直接通信せず、ブローカーと呼ばれる仲介サーバーを介して、トピックと呼ばれる話題の名前でメッセージを受け渡す。

## 仕組み

1. 購読者はブローカーへ接続し、興味のあるトピックを登録する。例: アプリは `home/+/temp`、記録係は `home/#`
2. 発行者はトピック名と中身を指定してブローカーへ発行する。例: `home/living/temp` に `24.5`
3. ブローカーはトピックが一致する購読者全員へ配る。購読者がいなければ、通常はそのまま捨てられる
4. 届け方の確実さはQoSで選ぶ。QoS 0は送りっぱなし、QoS 1は少なくとも1回(重複あり)、QoS 2はちょうど1回を狙う代わりに往復が増える

トピックは `/` 区切りの階層で、購読側では `+`(1階層分の任意)と `#`(それ以下の全部)というワイルドカードが使える。ほかに、最後の値を保持して新規購読者へ即渡す保持メッセージや、機器が異常切断したときにブローカーが代わりに出す遺言メッセージ(Last Will)といった仕組みもある。

## つまずきやすい点

- よくある誤解: 「MQTTはHTTPの代わりで、リクエストと応答の組がある」。基本は一方向の発行と購読であり、応答が欲しければ応答用トピックを別に用意する設計になる
- QoS 1は「確実に1回」ではなく「少なくとも1回」である。確認応答が途中で失われると再送され、同じメッセージが2回届く。受信処理は重複しても壊れない作りにする
- 購読者がオフラインの間に発行されたメッセージは、発行・購読のQoSが1以上でセッションを保持する設定でなければ、再接続後に届かないことがある。「送ったのに届いていない」は設定の問題であることが多い
- ブローカーが単一障害点になる。機器が増えるほど、ブローカーの可用性と認証・TLSの設定が重要になる

## 実装例(コード)

Pythonのpaho-mqttライブラリでの購読側の骨格である。

```python
import paho.mqtt.client as mqtt

def on_message(client, userdata, msg):
    print(msg.topic, msg.payload.decode())

client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2)
client.on_message = on_message
client.connect("broker.example.com", 1883)
client.subscribe("home/+/temp", qos=1)
client.loop_forever()
```

発行側は `client.publish("home/living/temp", "24.5", qos=1)` のようにトピックと値を渡す。

## まとめ

MQTTは、ブローカーとトピックを介して発行者と購読者を切り離す方式である。相手を知らなくてよい柔軟さと引き換えに、QoSの重複やブローカーの運用といった注意点を引き受ける。
