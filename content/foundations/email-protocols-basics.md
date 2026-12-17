---
name: メールのプロトコル(SMTP・IMAP・POP3)の基礎
category: IT知識
subcategory: ネットワーク
summary: 送信はSMTP、受信はIMAPかPOP3。役割ごとにプロトコルが分かれているのがメールの仕組み。
operationSteps:
  - label: メールソフトがSMTPで送信する
    note: 自分のプロバイダ等の送信サーバーへ預ける
  - label: サーバー同士がSMTPで配送する
    note: 宛先ドメインのMXレコードを引いて相手サーバーへ渡す
  - label: 受信サーバーにメールが保管される
    note: 受信者が取りに来るまでメールボックスに置かれる
  - label: IMAPで同期して読む
    note: サーバー上の状態と手元の表示をそろえる
  - label: POP3でダウンロードして読む
    note: 手元へ取り込む方式で、複数端末の同期には向かない
visual:
  kind: sequence
  question: "送ったメールは、相手のスマホにどう届くのか?"
  legend:
    - { key: send, label: "SMTP(送信・配送)", tone: blue, mark: "送" }
    - { key: store, label: "保管", tone: amber, mark: "箱" }
    - { key: sync, label: "IMAP(同期)", tone: green, mark: "同" }
    - { key: pop, label: "POP3(取り込み)", tone: violet, mark: "取" }
  actors:
    - { id: sender, label: "送信者", note: "メールソフト" }
    - { id: sendSrv, label: "送信サーバー", note: "SMTP" }
    - { id: recvSrv, label: "受信サーバー", note: "メールボックス" }
    - { id: receiver, label: "受信者", note: "スマホ・PC" }
  messages:
    - { id: submit, from: sender, to: sendSrv, label: "SMTPで預ける", note: "認証つきの送信受付(587番が一般的)", key: send }
    - { id: mx, from: sendSrv, to: sendSrv, label: "MXを引く", note: "宛先ドメインの受信サーバーを調べる", key: send }
    - { id: relay, from: sendSrv, to: recvSrv, label: "SMTPで配送", note: "サーバー同士の受け渡し(25番)", key: send }
    - { id: store, from: recvSrv, to: recvSrv, label: "メールボックスに保管", note: "受信者が来るまで置いておく", key: store }
    - { id: imap, from: receiver, to: recvSrv, label: "IMAPで同期", note: "既読やフォルダの状態もサーバーとそろう(993番)", key: sync }
    - { id: pop, from: receiver, to: recvSrv, label: "POP3で取り込む", note: "手元へダウンロードする(995番)", key: pop }
  steps:
    - short: "SMTPで送信"
      send: [submit]
      verdict: "送信者はまず自分の送信サーバーへ預ける。相手へ直接送るわけではない"
    - short: "サーバー間配送"
      send: [mx, relay]
      verdict: "送信サーバーがMXレコードで宛先サーバーを知り、SMTPで渡す"
    - short: "保管される"
      send: [store]
      state: { recvSrv: store }
      verdict: "相手がオフラインでも、受信サーバーが預かっているので届いたことになる"
    - short: "IMAPで読む"
      send: [imap]
      state: { receiver: sync }
      verdict: "○ サーバー上のメールを同期して読むため、スマホとPCで既読状態がそろう"
    - short: "POP3で読む"
      send: [pop]
      state: { receiver: pop }
      verdict: "△ 手元へ取り込む方式。取り込んだ端末でしか読めない状態になりやすい"
  summary: "送信と配送はSMTP、受信はIMAP(同期)かPOP3(取り込み)。3つは競合ではなく役割分担である。"
tips:
  - 送信だけ失敗するときは、受信設定ではなく送信サーバーとその認証・ポートを疑う
  - スマホとPCの両方で同じメールボックスを読むなら、IMAPを選ぶと既読状態がそろう
  - 迷惑メール判定を避けるため、SPF・DKIM・DMARCのDNS設定がそろっているか確かめる
---

## 概要

メールは1つのプロトコルで完結しない。送る・配送する役割はSMTP、受け取って読む役割はIMAPまたはPOP3が担う。メールソフトの設定画面で送信サーバーと受信サーバーを別々に聞かれるのはこのためである。

## 仕組み

1. 送信者のメールソフトは、認証つきで自分の送信サーバーへメールを預ける。これをサブミッションと呼び、587番ポートが一般的である
2. 送信サーバーは宛先ドメインの[MXレコード](/foundations/dns-record-types-basics)を引き、相手の受信サーバーへSMTP(25番)で配送する。相手が一時的に応答しなければ、しばらく再送を試みる
3. 受信サーバーはメールボックスに保管する。受信者がオフラインでも問題ないのはこの保管のおかげである
4. 受信者はIMAP(暗号化ありで993番)でサーバーと同期して読むか、POP3(暗号化ありで995番)で手元へ取り込んで読む

IMAPはメール本体も既読・フォルダの状態もサーバー側が正であり、複数端末で同じ状態が見える。POP3は取り込むことが主目的で、設定次第ではサーバーにコピーを残せるが、既読状態の同期はできない。

## つまずきやすい点

- よくある誤解: 「SMTP・IMAP・POP3はどれか1つを選ぶもの」。SMTPは送信側、IMAPとPOP3は受信側の選択肢であり、組み合わせて使う
- 「メールが届かない」とき、送信サーバーが預かった時点では成功していても、配送先で拒否されれば後からエラーメールが返る。送信直後の成功表示は配送完了を意味しない
- 25番ポートは、迷惑メール対策として多くの回線で外部への直接送信が制限されている。メールソフトからの送信に587番を使うのはこのためでもある
- SPF・DKIM・DMARCは、なりすまし対策としてDNSに認証情報を置く仕組みで、設定が欠けると正規のメールでも迷惑メールに寄せられやすい

## 実装例(コード)

Pythonの標準ライブラリで、送信とIMAP受信の骨格は次のようになる。資格情報は環境変数などから渡す前提の断片である。

```python
import imaplib
import smtplib
import ssl
from email.message import EmailMessage

msg = EmailMessage()
msg["From"] = "me@example.com"
msg["To"] = "you@example.net"
msg["Subject"] = "こんにちは"
msg.set_content("本文です")

context = ssl.create_default_context()
with smtplib.SMTP("smtp.example.com", 587) as smtp:
    smtp.starttls(context=context)
    smtp.login("me@example.com", password)  # passwordは外部から渡す
    smtp.send_message(msg)

with imaplib.IMAP4_SSL("imap.example.com", 993) as imap:
    imap.login("me@example.com", password)
    imap.select("INBOX")
    status, data = imap.search(None, "UNSEEN")
    print("未読の件数:", len(data[0].split()))
```

## まとめ

メールはSMTPで預けて配送し、受信サーバーに保管されたものをIMAPで同期するかPOP3で取り込む仕組みである。設定でつまずいたら、送信側と受信側のどちらで失敗しているかを切り分けることが近道になる。
