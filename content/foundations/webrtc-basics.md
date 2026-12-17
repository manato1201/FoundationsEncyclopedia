---
name: WebRTCの基礎
category: IT知識
subcategory: Webの基礎
summary: ブラウザ同士が基本は直接つながり、映像・音声・データを低遅延で送り合う仕組み。直接つながらない場合はTURNサーバーが中継する。
operationSteps:
  - label: カメラとマイクを取得する
    note: 利用者の許可を得て、映像と音声の流れを用意する
  - label: 接続情報(SDP)を交換する
    note: 自分のサーバー経由で、対応形式などを伝え合う
  - label: 経路の候補(ICE)を交換する
    note: 直接つながれる住所の候補を集めて試す
  - label: 直接つながれば送り合う
    note: 映像・音声・データを暗号化して直接やり取りする
  - label: つながらなければ中継を使う
    note: TURNサーバー経由に切り替えて接続を成立させる。暗号化は保たれる
visual:
  kind: sequence
  question: "ビデオ通話の映像は、どうやって相手に届くのか?"
  legend:
    - { key: local, label: "手元の準備", tone: gray, mark: "・" }
    - { key: signal, label: "シグナリング(自前サーバー)", tone: amber, mark: "紹" }
    - { key: ice, label: "経路の候補集め", tone: blue, mark: "候" }
    - { key: media, label: "映像・音声の通信", tone: green, mark: "通" }
  actors:
    - { id: a, label: "ブラウザA", note: "発信側" }
    - { id: sig, label: "自前サーバー", note: "紹介役" }
    - { id: stun, label: "STUN/TURN", note: "経路の補助" }
    - { id: b, label: "ブラウザB", note: "受信側" }
  messages:
    - { id: media, from: a, to: a, label: "カメラ取得", note: "許可を得て映像・音声を用意", key: local }
    - { id: offer, from: a, to: sig, label: "SDPオファー", note: "対応形式などを書いた接続情報", key: signal }
    - { id: offer2, from: sig, to: b, label: "SDPオファーを転送", key: signal }
    - { id: answer, from: b, to: sig, label: "SDPアンサー", note: "受け入れる形式を返す", key: signal }
    - { id: answer2, from: sig, to: a, label: "SDPアンサーを転送", key: signal }
    - { id: stunQ, from: a, to: stun, label: "外から見た住所は?", note: "STUNで自分の公開IPとポートを知る", key: ice }
    - { id: iceEx, from: a, to: sig, label: "ICE候補を送る", note: "つながれる住所の候補一覧", key: ice }
    - { id: iceEx2, from: sig, to: b, label: "ICE候補を転送", key: ice }
    - { id: direct, from: a, to: b, label: "映像・音声・データ", note: "直接接続。暗号化されている", key: media }
    - { id: turn, from: a, to: stun, label: "TURNで中継", note: "直接つながらない場合の代替経路", key: media }
    - { id: turn2, from: stun, to: b, label: "中継された映像・音声", key: media }
  steps:
    - short: "カメラ取得"
      send: [media]
      verdict: "まず利用者の許可を得て、送る映像と音声を用意する"
    - short: "SDP交換"
      send: [offer, offer2, answer, answer2]
      verdict: "接続情報の交換(シグナリング)はWebRTCの外で、自前のサーバーが仲介する"
    - short: "ICE候補"
      send: [stunQ, iceEx, iceEx2]
      verdict: "NATの内側にいても届く住所の候補を集め、相手と交換して試し合う"
    - short: "直接接続"
      send: [direct]
      state: { a: media, b: media }
      verdict: "○ 直接の経路が決まれば、映像と音声はブラウザ同士で直接送り合う"
    - short: "中継に切替"
      send: [turn, turn2]
      verdict: "△ 厳しいネットワークでは直接つながらず、TURNサーバーの中継に頼る"
  summary: "紹介と経路探しをサーバーが助け、直接つながればブラウザ同士、無理ならTURN経由で送り合う。"
tips:
  - シグナリングの方法は自分で用意する必要があるので、既存のWebSocket等と組み合わせて設計する
  - TURNサーバーは帯域を消費するので、利用割合を見積もって運用コストを考える
  - カメラとマイクの取得はHTTPSのページでないと許可されない点に注意する
---

## 概要

WebRTCは、基本はブラウザ同士が直接接続して映像・音声・データを送り合い、直接できない場合はTURNサーバーが中継する仕組みである。ビデオ通話や画面共有、ブラウザゲームの低遅延通信に使われる。直接接続できればサーバーを経由せず遅延が小さい反面、接続を成立させるまでの段取りが多い。

## 仕組み

1. `getUserMedia` で利用者の許可を得て、カメラとマイクの流れ(ストリーム)を取得する
2. 対応する映像形式などを含む接続情報(SDP)を、自分のサーバー経由で相手と交換する。この紹介のやり取りをシグナリングと呼び、方法はWebRTCの仕様では決まっていない
3. 自分に届く住所の候補(ICE候補)を集める。家庭内ネットワークの内側にいる場合、STUNサーバーに聞くことで外から見た自分の住所を知る
4. 候補同士を試し合い、直接の経路が決まれば接続する。映像・音声は暗号化されて送られる
5. どうしても直接つながらない環境では、TURNサーバーが中継する経路に切り替える

映像・音声のほかに、任意のデータを送るデータチャネルも使える。信頼性をTCP並みにすることも、遅延優先で欠落を許すことも選べる。

## つまずきやすい点

- よくある誤解: 「WebRTCを使えばサーバーは不要」。シグナリング用の自前サーバーは必須であり、環境によってはSTUNやTURNの用意も必要になる。不要になるのは、直接接続できた場合の映像データの中継だけである
- NATの種類によっては直接接続が成立しない割合が無視できない。TURNを用意しないと、特定の利用者だけつながらない障害になる
- カメラとマイクの取得には利用者の許可と、原則としてHTTPSのページが必要である。開発中のlocalhostは例外として扱われる
- 接続が切れたときの再接続や、相手の映像が止まったときの表示は、アプリ側で作り込む必要がある

## 実装例(コード)

接続オブジェクトを作り、映像を載せて、ICE候補をシグナリングサーバーへ送る骨格である。

```javascript
const pc = new RTCPeerConnection({
  iceServers: [{ urls: "stun:stun.example.com:3478" }],
});

const stream = await navigator.mediaDevices.getUserMedia({
  video: true,
  audio: true,
});
for (const track of stream.getTracks()) {
  pc.addTrack(track, stream);
}

pc.onicecandidate = (event) => {
  if (event.candidate) {
    signaling.send({ type: "ice", candidate: event.candidate });
  }
};

const offer = await pc.createOffer();
await pc.setLocalDescription(offer);
signaling.send({ type: "offer", sdp: offer });
```

## まとめ

WebRTCは、シグナリングと経路探しをサーバーの助けで行い、成立後は直接、できない場合はTURN中継で送り合う仕組みである。低遅延の代償として、接続成立までの段取りとTURNの運用を引き受ける。
