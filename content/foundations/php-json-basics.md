---
name: JSONの読み書きの基礎
category: プログラミング言語
subcategory: PHP
summary: json_encodeでPHPの値をJSON文字列にし、json_decodeで戻す。連想配列として読むかオブジェクトとして読むかを選べる。
operationSteps:
- label: 配列を用意する
  note: PHPの連想配列としてデータを持つ
- label: json_encodeで文字列化
  note: JSON文字列に変換して送れる形にする
- label: json_decodeで戻す
  note: trueを付けると連想配列として読める
- label: 値を取り出す
  note: 配列のキーでアクセスできる
- label: 失敗を検出する
  note: JSON_THROW_ON_ERRORで例外にする
visual:
  kind: zones
  question: "連想配列をJSONにして戻すと、形はどう変わる?"
  legend:
    - { key: arr, label: "PHPの連想配列", tone: amber, mark: "配" }
    - { key: json, label: "JSON文字列", tone: blue, mark: "文" }
    - { key: decoded, label: "戻した値", tone: green, mark: "戻" }
    - { key: ng, label: "失敗", tone: pink, mark: "×" }
  zones:
    - { id: php, label: "PHPの配列", note: "キー => 値" }
    - { id: jsonzone, label: "JSON文字列", note: "送れる形" }
    - { id: out, label: "結果", note: "取り出し・例外" }
  items:
    - { id: pname, label: "name => 'Aki'" }
    - { id: page, label: "age => 20" }
    - { id: jstr, label: "{\"name\":\"Aki\",\"age\":20}" }
    - { id: dname, label: "name => 'Aki'(戻り)" }
    - { id: dage, label: "age => 20(戻り)" }
    - { id: taken, label: "Aki:21" }
    - { id: broken, label: "壊れたJSON" }
    - { id: exc, label: "JsonException" }
  steps:
    - short: "配列を用意"
      place: { pname: php, page: php, jstr: null, dname: null, dage: null, taken: null, broken: null, exc: null }
      state: { pname: arr, page: arr }
      verdict: "PHP側は連想配列としてデータを持つ"
    - short: "encode"
      place: { jstr: jsonzone }
      state: { jstr: json }
      highlight: [pname, page, jstr]
      verdict: "json_encodeで、キーと値の組が1本のJSON文字列になる"
    - short: "decode"
      place: { dname: php, dage: php }
      state: { dname: decoded, dage: decoded }
      highlight: [jstr, dname, dage]
      verdict: "json_decode(..., true)で、同じキーを持つ連想配列として戻る"
    - short: "取り出す"
      place: { taken: out }
      state: { taken: decoded }
      highlight: [dname, dage, taken]
      verdict: "ageは数値20として戻るので、+1してAki:21と取り出せる"
    - short: "失敗検出"
      place: { broken: jsonzone, exc: out }
      state: { broken: ng, exc: ng }
      highlight: [broken, exc]
      verdict: "○ JSON_THROW_ON_ERRORを付けると、壊れたJSONは例外で検出できる"
  summary: "encodeで文字列化、decode(true)で連想配列に戻し、型を保って取り出せる。"
tips:
- json_decodeの第2引数を省くとstdClassになる。配列として扱うならtrueを付ける
- 壊れたJSONのdecodeは既定ではnull、encode失敗はfalseになる。どちらもJSON_THROW_ON_ERRORで例外にして気付く
- 日本語をそのまま出したい場合はJSON_UNESCAPED_UNICODEを指定する
---

## 概要

PHPと外部システムの間でデータをやり取りする際の標準形式がJSONである。`json_encode`がPHPの値をJSON文字列へ、`json_decode`がJSON文字列をPHPの値へ変換する。

## 基礎文法

```php
<?php
$user = ['name' => 'Aki', 'age' => 20];
$json = json_encode($user);            // {"name":"Aki","age":20}
$data = json_decode($json, true);      // 連想配列として戻る
echo $data['name'];                    // Aki

$obj = json_decode($json);             // stdClassとして戻る
echo $obj->name;                       // Aki
```

日本語をエスケープせずに出す場合は`JSON_UNESCAPED_UNICODE`、整形して出す場合は`JSON_PRETTY_PRINT`をオプションに渡す。

## つまずきやすい点

- `json_decode`の第2引数を省略するとオブジェクト(`stdClass`)になり、配列のつもりで`$data['name']`と書くとエラーになる
- 壊れたJSONを渡すと既定では`null`が返り、失敗に気付きにくい。`JSON_THROW_ON_ERROR`を付けると例外になる
- PHPの連想配列のキーが連番でない場合、JSONではオブジェクトとして出力される。配列として出したい場合は`array_values`で振り直す

## 実装例(コード)

```php
<?php
try {
    $data = json_decode('{"tags":["php","json"]}', true, 512, JSON_THROW_ON_ERROR);
    echo implode(',', $data['tags']);
} catch (JsonException $e) {
    echo 'JSONが壊れている';
}
```
