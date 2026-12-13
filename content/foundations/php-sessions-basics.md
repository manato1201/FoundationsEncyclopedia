---
name: セッションの基礎
category: プログラミング言語
subcategory: PHP
summary: リクエストをまたいでサーバー側にデータを保持する仕組み。ブラウザにはセッションIDだけをCookieで持たせる。
operationSteps:
- label: session_start()で開始する
  note: 出力より前に呼び、セッションを使える状態にする
- label: $_SESSIONに保存する
  note: 連想配列に値を入れるとサーバー側に残る
- label: IDがCookieで返る
  note: ブラウザはセッションIDだけを保持する
- label: 次のリクエストでIDを送る
  note: CookieのIDでサーバー側のデータが引かれる
- label: 値を読み出して使う
  note: ログイン状態などをリクエストをまたいで使える
visual:
  kind: sequence
  question: ログイン状態は、リクエストをまたいでどう保たれる?
  legend:
  - key: id
    label: セッションID
    tone: amber
  - key: data
    label: 保存データ
    tone: green
  actors:
  - id: browser
    label: ブラウザ
  - id: php
    label: PHP
  - id: store
    label: サーバー保存領域
  messages:
  - id: start
    from: browser
    to: php
    label: 1回目のリクエスト
  - id: save
    from: php
    to: store
    label: user_id=42を保存
    key: data
  - id: cookie
    from: php
    to: browser
    label: 'Cookie: ID=abc'
    key: id
  - id: again
    from: browser
    to: php
    label: '2回目: Cookie ID=abc'
    key: id
  - id: load
    from: php
    to: store
    label: IDでデータを引く
    key: data
  steps:
  - send:
    - start
    short: 開始
    verdict: session_start()は出力より前に呼ぶ
  - send:
    - save
    state:
      store: data
    short: 保存
    verdict: $_SESSION["user_id"]=42 でサーバー側に値が残る
  - send:
    - cookie
    state:
      browser: id
    short: IDを渡す
    verdict: ○ ブラウザに渡るのはデータではなくセッションIDだけ
  - send:
    - again
    short: IDを送る
    verdict: 次のリクエストでCookieのIDが自動で送られる
  - send:
    - load
    state:
      php: data
    short: 読み出す
    verdict: IDに対応するデータが復元され、$_SESSIONから読める
  summary: データはサーバー側、ブラウザはIDだけ。IDを鍵にリクエストをまたいで状態を保つ。
tips:
- session_start()はHTML出力より前に呼ぶ。後だとCookieを送れず警告になる
- ログイン成功時はsession_regenerate_id(true)でIDを作り直し固定化を防ぐ
- セッションに大きなデータやオブジェクトを詰め込むと毎回読み書きが重くなる
---

## 概要

HTTPはリクエストごとに独立しており、そのままではログイン状態などを保持できない。セッションは、データをサーバー側に保存し、ブラウザには対応付けのためのセッションIDだけをCookieで持たせる仕組みである。

## 基礎文法

```php
<?php
session_start();              // 出力より前に呼ぶ
$_SESSION['user_id'] = 42;    // サーバー側に保存される
```

次のリクエストでは、ブラウザがCookieのセッションIDを送り、PHPが対応するデータを復元する。

```php
<?php
session_start();
$userId = $_SESSION['user_id'] ?? null;  // 42が読める
```

破棄する場合は`$_SESSION = [];`で中身を空にし、`session_destroy()`で保存領域側も消す。ログアウトではCookie自体も期限切れにして消す。

## つまずきやすい点

- `session_start()`より前にHTMLや空白を出力すると、Cookieヘッダーを送れず警告になる。ファイル先頭の空白やBOMにも注意する
- ログイン前後で同じIDを使い続けるとセッション固定化攻撃の対象になる。ログイン成功時に`session_regenerate_id(true)`でIDを作り直す
- 既定のCookie方式では、Cookieが無効だとIDが伝わらず毎回新しいセッションになる(URLにIDを載せる方式は漏えいリスクがあるため通常使わない)

## 実装例(コード)

```php
<?php
session_start();
$_SESSION['count'] = ($_SESSION['count'] ?? 0) + 1;
echo $_SESSION['count'] . "回目の訪問";
```
