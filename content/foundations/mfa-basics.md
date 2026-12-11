---
name: "多要素認証(MFA)の基礎"
category: IT知識
subcategory: "セキュリティ"
summary: "パスワードに加えて、持っているもの・本人の特徴など、種類の違う確認を組み合わせて本人を確かめる。"
claim: "多要素認証は、種類の違う確認を重ねて、本人かどうかを確かめる。"
operationSteps:
  - label: "IDとパスワードを入力する"
    note: "1つ目の要素。「知っているもの」で確認する"
  - label: "2つ目の要素を求められる"
    note: "スマートフォンのアプリが出す数字、セキュリティキーなど、「持っているもの」で確認する"
  - label: "2つ目の要素を提示する"
    note: "表示された確認コードを入力する、キーをかざすなどを行う"
  - label: "両方が正しければログインできる"
    note: "どちらか一方だけでは、ログインできない"
  - label: "パスワードが漏れても守られる"
    note: "パスワードだけが盗まれても、2つ目の要素がないと、不正なログインを防げる"
quiz:
  - question: "パスワードと組み合わせて多要素になるものはどれか"
    choices:
      - "スマートフォンのアプリが出す確認コード"
      - "もう1つのパスワード"
      - "ユーザー名"
    answer: 0
    explanation: "種類の違う要素(持っているもの)を重ねると、多要素になる。"
visual:
  kind: sequence
  question: "パスワードが盗まれても、なぜ不正にログインできない?"
  legend:
    - { key: "know", label: "知っているもの", tone: "blue", mark: "知" }
    - { key: "have", label: "持っているもの", tone: "violet", mark: "持" }
    - { key: "check", label: "確認", tone: "amber", mark: "?" }
    - { key: "ok", label: "ログイン成功", tone: "green", mark: "○" }
    - { key: "bad", label: "拒否", tone: "pink", mark: "×" }
  actors:
    - { id: "app", label: "認証アプリ", note: "スマートフォン" }
    - { id: "user", label: "ユーザー", note: "本人" }
    - { id: "service", label: "サービス" }
    - { id: "attacker", label: "攻撃者", note: "パスワードだけ盗んだ" }
  messages:
    - { id: "pw", from: "user", to: "service", label: "ID・パスワード", note: "1 つ目の要素", key: "know" }
    - { id: "chk1", from: "service", to: "service", label: "1 つ目を確認", note: "パスワードが合っているか", key: "check" }
    - { id: "ask2", from: "service", to: "user", label: "2 つ目を求める", key: "check" }
    - { id: "code", from: "app", to: "user", label: "確認コードを表示", note: "アプリが出す数字。一定時間ごとに変わる", key: "have" }
    - { id: "submit", from: "user", to: "service", label: "確認コードを入力", note: "2 つ目の要素", key: "have" }
    - { id: "ok", from: "service", to: "user", label: "ログイン成功", note: "両方が正しいときだけ", key: "ok" }
    - { id: "steal", from: "attacker", to: "service", label: "盗んだパスワード", note: "確認コードは持っていない", key: "bad" }
    - { id: "deny", from: "service", to: "attacker", label: "ログインを拒否", note: "2 つ目の要素がない", key: "bad" }
  steps:
    - short: "パスワード"
      send: ["pw", "chk1"]
      state: { user: "know" }
      verdict: "1 つ目は、知っているもの(パスワード)で確認する"
    - short: "2 つ目を求める"
      send: ["ask2"]
      verdict: "パスワードが合っても、まだ入れない。種類の違う確認を求める"
    - short: "2 つ目を提示"
      send: ["code", "submit"]
      state: { user: "have" }
      verdict: "持っているもの(スマートフォンのアプリなど)で確認する"
    - short: "ログイン"
      send: ["ok"]
      verdict: "○ 両方が正しければ入れる。どちらか一方だけでは入れない"
    - short: "漏れても守る"
      send: ["steal", "deny"]
      verdict: "○ パスワードだけが盗まれても、不正なログインは防げる"
  summary: "種類の違う確認(知っているもの + 持っているもの)を重ねる。同じ種類を 2 つ重ねても、多要素にはならない。"
tips:
  - 秘密の質問を2つ目にしない。パスワードと同じ知識なので、持っているものか本人の特徴で確かめるとよい。
  - SMSコードしか使っていない場合は、認証アプリやセキュリティキーへ切り替えられないか設定で確かめるとよい。
  - 確認コードを入れる前に偽サイトでないか確かめる。選べるならFIDO2やパスキーを選ぶとよい。
---

## 概要

**多要素認証**(MFA)は、本人確認に、種類の異なる複数の要素を使う方法。パスワード(知っているもの)に、スマートフォンやセキュリティキー(持っているもの)、指紋や顔(本人の特徴)を組み合わせる。パスワードが漏れても、不正なログインを防ぎやすい。

## 基礎文法

| 要素の種類 | 例 |
| --- | --- |
| 知っているもの | パスワード・PIN |
| 持っているもの | スマートフォン・セキュリティキー |
| 本人の特徴 | 指紋・顔 |

## つまずきやすい点

- 同じ種類の要素を2つ重ねても、多要素にはならない(パスワードと秘密の質問は、どちらも知識)
- SMSで送るコードは、手軽だが、乗っ取りや偽サイトに弱い面がある。より強い方式(認証アプリ、セキュリティキー)も選べる
- 偽サイトで、確認コードまで盗まれる場合がある。偽サイトに強い方式(FIDO2/パスキーなど)がある

## 実装例(コード)

```python
import pyotp  # 認証アプリと同じ方式(TOTP)の例

secret = pyotp.random_base32()
totp = pyotp.TOTP(secret)
print(totp.now())          # 30秒ごとに変わる6桁のコード
print(totp.verify('123456'))
```
