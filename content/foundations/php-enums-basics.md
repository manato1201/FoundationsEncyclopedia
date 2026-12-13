---
name: enumの基礎
category: プログラミング言語
subcategory: PHP
summary: 取りうる値を決まった候補だけに制限する型(PHP 8.1以降)。値付きのbacked enumは文字列や整数との相互変換もできる。
operationSteps:
- label: enumを定義する
  note: 候補をcaseとして列挙する
- label: 型を付けた変数へ代入する
  note: Status型と宣言した場所には候補のどれかだけが入る
- label: matchで分岐する
  note: 候補ごとに処理を書き分けられる
- label: backed値を使う
  note: valueプロパティで文字列値が取れる
- label: 文字列から戻す
  note: from()で文字列をenumに戻せる
visual:
  kind: zones
  question: "Status::Activeをmatchとvalueに通すと何が出る?"
  legend:
    - { key: cand, label: "enumの候補", tone: green, mark: "候" }
    - { key: conv, label: "変換・分岐", tone: violet, mark: "変" }
    - { key: str, label: "文字列", tone: amber, mark: "文" }
  zones:
    - { id: cand, label: "候補", note: "この2つだけ" }
    - { id: conv, label: "変換・分岐" }
    - { id: result, label: "結果" }
  items:
    - { id: active, label: "Status::Active" }
    - { id: closed, label: "Status::Closed" }
    - { id: var, label: "$status" }
    - { id: matchn, label: "match" }
    - { id: labeln, label: "'有効'" }
    - { id: valuen, label: "->value" }
    - { id: strn, label: "'active'" }
    - { id: strclosed, label: "'closed'" }
    - { id: fromn, label: "Status::from()" }
    - { id: back, label: "Status::Closed" }
  steps:
    - short: "enum定義"
      place: { active: cand, closed: cand }
      state: { active: cand, closed: cand }
      highlight: [active, closed]
      verdict: "候補はActiveとClosedの2つだけに制限される"
    - short: "代入"
      place: { var: cand }
      state: { var: conv }
      highlight: [var, active]
      verdict: "$statusには候補のどれかだけが入る。ここではActive"
    - short: "match分岐"
      place: { matchn: conv, labeln: result }
      state: { matchn: conv, labeln: str }
      highlight: [active, matchn, labeln]
      verdict: "matchがActiveの枝を選び「有効」になる"
    - short: "backed値"
      place: { valuen: conv, strn: result }
      state: { valuen: conv, strn: str }
      highlight: [active, valuen, strn]
      verdict: "○ ->valueで、backed値の文字列'active'が取れる"
    - short: "文字列から戻す"
      place: { strclosed: cand, fromn: conv, back: result }
      state: { strclosed: str, fromn: conv, back: cand }
      highlight: [strclosed, fromn, back]
      verdict: "from('closed')でStatus::Closedに戻り、nameはClosed"
  summary: "候補を型で固定し、backed値で文字列との相互変換もできる。"
tips:
- from()は一致しない値で例外になる。失敗をnullで受けたいならtryFrom()を使う
- enumにはメソッドも書ける。候補ごとの表示名はメソッドに寄せると散らからない
- enumはPHP 8.1以降。古い環境ではクラス定数で代用されていた点に注意する
---

## 概要

`enum`は、取りうる値を決まった候補だけに制限する型で、PHP 8.1で導入された。文字列定数の寄せ集めと違い、候補外の値を型の段階で排除できる。文字列や整数の値を付けたbacked enumは、外部データとの相互変換も担える。

## 基礎文法

```php
<?php
enum Status: string {
    case Active = 'active';
    case Closed = 'closed';
}

$status = Status::Active;
echo $status->value;  // active
echo $status->name;   // Active

$back = Status::from('closed');       // Status::Closed
$maybe = Status::tryFrom('unknown');  // null(例外にならない)
```

enumにはメソッドも定義でき、候補ごとの表示名などを型の中に閉じ込められる。`match`式と組み合わせると、候補の網羅を書き漏らしたときに気付きやすい。

## つまずきやすい点

- `from()`は一致する候補が無いと例外になる。外部入力など失敗しうる変換には`tryFrom()`を使い、nullを処理する
- 値を付けないpure enumには`value`プロパティが無く、`from()`も使えない。保存や送信が要るならbacked enumにする
- enumは継承できず、インスタンスを`new`で作ることもできない。候補はcaseで列挙したものだけである

## 実装例(コード)

```php
<?php
enum Suit: string {
    case Hearts = 'H';
    case Spades = 'S';
    public function label(): string {
        return match ($this) {
            self::Hearts => 'ハート',
            self::Spades => 'スペード',
        };
    }
}
echo Suit::Hearts->label();
```
