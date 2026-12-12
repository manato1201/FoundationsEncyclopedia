---
name: パスワードの保存方法(ハッシュ化とソルト)
category: IT知識
subcategory: セキュリティ
summary: パスワードはそのまま保存せず、ソルトを加えて時間のかかるハッシュ関数で保存する。
claim: "パスワードは、直接は元に戻せない形で、ソルトを加えて保存する。"
operationSteps:
  - label: ユーザーがパスワードを登録する
    note: 入力されたパスワードを、そのままデータベースに保存しない
  - label: ソルトを作る
    note: ユーザーごとにランダムな値(ソルト)を作る。同じパスワードでも、結果が変わる
  - label: ソルトを加えてハッシュ化する
    note: パスワードとソルトを、パスワード用のハッシュ関数(bcrypt・Argon2など)で処理する
  - label: ソルトを含むハッシュ文字列を保存する
    note: 保存するのは、ソルトを含むハッシュ文字列だけ。元のパスワードは保存しない
  - label: ログイン時に同じ処理で比べる
    note: 入力されたパスワードに同じソルトを加えてハッシュ化し、保存した値と一致するかを確かめる
quiz:
  - question: "パスワードの保存方法として適切なものはどれか"
    choices:
      - "そのまま保存する"
      - "元に戻せる暗号化だけで保存する"
      - "ソルトを加えて、パスワード用のハッシュ関数で保存する"
    answer: 2
    explanation: "ソルト付きのハッシュなら、保存された値から元のパスワードを直接取り出せない。"
visual:
  kind: sequence
  question: "パスワードを、データベースにどう保存すれば安全?"
  legend:
    - { key: "plain", label: "平文のパスワード", tone: "pink", mark: "!" }
    - { key: "salt", label: "ソルト", tone: "violet", mark: "塩" }
    - { key: "hash", label: "ハッシュ化・比較", tone: "blue", mark: "#" }
    - { key: "saved", label: "保存済み", tone: "cyan", mark: "保" }
    - { key: "ok", label: "ログイン成功", tone: "green", mark: "○" }
  actors:
    - { id: "user", label: "ユーザー" }
    - { id: "app", label: "アプリ" }
    - { id: "db", label: "データベース" }
  messages:
    - { id: "reg", from: "user", to: "app", label: "パスワードを登録", note: "受け取った値を、そのまま保存しない", key: "plain" }
    - { id: "salt", from: "app", to: "app", label: "ソルトを作る", note: "ユーザーごとのランダムな値。同じパスワードでも、結果が変わる", key: "salt" }
    - { id: "hash", from: "app", to: "app", label: "ソルトを加えてハッシュ化", note: "bcrypt・Argon2 など、パスワード用の関数で処理する", key: "hash" }
    - { id: "store", from: "app", to: "db", label: "ソルトを含むハッシュ文字列を保存", note: "元のパスワードは保存しない", key: "saved" }
    - { id: "login", from: "user", to: "app", label: "ログイン(パスワードを入力)", key: "plain" }
    - { id: "fetch", from: "app", to: "db", label: "ユーザーの行を取り出す", key: "saved" }
    - { id: "row", from: "db", to: "app", label: "ソルトを含むハッシュ文字列", key: "saved" }
    - { id: "compare", from: "app", to: "app", label: "同じ処理で比べる", note: "保存済みハッシュ文字列のソルトで入力をハッシュ化し、一致するか", key: "hash" }
    - { id: "result", from: "app", to: "user", label: "一致ならログイン", key: "ok" }
  steps:
    - short: "登録"
      send: ["reg"]
      verdict: "× 受け取ったパスワードを、そのまま DB に入れない"
    - short: "ソルト"
      send: ["salt"]
      verdict: "ユーザーごとに別のソルトを作る"
    - short: "ハッシュ化"
      send: ["hash"]
      verdict: "計算に時間のかかる、パスワード用のハッシュ関数を使う"
    - short: "保存"
      send: ["store"]
      state: { db: "saved" }
      verdict: "○ DB に入るのは、ソルトを含むハッシュ文字列だけ。ハッシュから直接は元に戻せない(弱いパスワードは推測されうる)"
    - short: "ログイン"
      send: ["login", "fetch", "row", "compare", "result"]
      verdict: "○ 元のパスワードは持たず、同じ計算の結果どうしを比べる"
  summary: "パスワードは、ソルトを加え、パスワード用のハッシュ関数で、直接は元に戻せない形にして保存する(弱いパスワードは推測されうる)。SHA-256 のような高速な関数をそのまま使わない。"
tips:
  - 既存の保存処理にSHA-256があれば、bcryptやArgon2などパスワード用の関数への移行を検討するとよい。
  - ソルトを別に隠そうとせずハッシュ文字列に含めて保存し、ログイン時に同じソルトで比べるとよい。
  - 同じパスワードのテスト用アカウントを2つ作り、保存されたハッシュ値が違うかで確かめるとよい。
---

## 概要

パスワードを平文でデータベースに保存すると、情報が漏れたときに、すべてのパスワードが読まれてしまう。そこで、**直接は元に戻せない形(ハッシュ値)**で保存する。さらに、ユーザーごとのランダムな値(**ソルト**)を加え、**計算に時間のかかる**パスワード用のハッシュ関数を使う。

## 基礎文法

| 用語 | 意味 |
| --- | --- |
| ハッシュ値 | 元のデータから計算した、固定長の値。直接は元のデータに戻せない(弱いパスワードは推測されうる) |
| ソルト | ユーザーごとに作るランダムな値。同じパスワードでも結果が変わる |
| ストレッチング | わざと計算に時間をかけて、総当たり攻撃を難しくする |

## つまずきやすい点

- SHA-256のような高速なハッシュ関数を、そのままパスワードに使わない。高速だと、総当たりで試されやすい。bcrypt・scrypt・Argon2のような、パスワード用の関数を使う
- ハッシュ化は暗号化とは違う。暗号化は鍵で元に戻せるが、ハッシュ化は直接は元に戻せない
- ソルトは秘密にしなくてよい(bcrypt・Argon2では、ソルトやパラメータがハッシュ文字列の中に埋め込まれて保存される)。目的は、同じパスワードを見分けにくくし、事前に計算した表の攻撃を防ぐこと
- ハッシュ化したからといって、弱いパスワードが安全になるわけではない

## 実装例(コード)

```python
import bcrypt

hashed = bcrypt.hashpw(b"my-password", bcrypt.gensalt())  # ソルトは自動で含まれる
print(bcrypt.checkpw(b"my-password", hashed))  # True
```
