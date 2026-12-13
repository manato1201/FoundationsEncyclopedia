---
name: トレイトの基礎
category: プログラミング言語
subcategory: PHP
summary: クラスにメソッドのまとまりを取り込む仕組み。継承が1つだけのPHPで、横断的な機能を複数クラスへ配れる。
operationSteps:
- label: トレイトを定義する
  note: traitの中に共通メソッドを書く
- label: useで取り込む
  note: クラスの中でuse トレイト名と書く
- label: メソッドが使える
  note: 自分のメソッドのように呼べる
- label: 複数を組み合わせる
  note: カンマ区切りで複数トレイトを取り込める
- label: 衝突を解決する
  note: 同名メソッドはinsteadofで優先を指定する
visual:
  kind: graph
  directed: true
  question: 継承・トレイト・インターフェースは、クラスへどうつながる?
  legend:
  - key: inherit
    label: 継承
    tone: blue
    mark: 親
  - key: trait
    label: トレイト
    tone: green
    mark: 部
  - key: iface
    label: 宣言のみ
    tone: amber
    mark: 宣
  nodes:
  - id: parent
    label: 親クラス
    x: 14
    y: 16
  - id: classa
    label: クラスA
    x: 42
    y: 16
  - id: traitx
    label: トレイトX
    x: 14
    y: 48
  - id: traity
    label: トレイトY
    x: 14
    y: 76
  - id: classb
    label: クラスB
    x: 48
    y: 62
  - id: iface
    label: インターフェース
    x: 70
    y: 16
  - id: classc
    label: クラスC
    x: 90
    y: 48
  edges:
  - from: parent
    to: classa
  - from: traitx
    to: classb
  - from: traity
    to: classb
  - from: iface
    to: classc
  steps:
  - short: 定義
    nodes:
      parent: inherit
      traitx: trait
      traity: trait
      iface: iface
    focus:
    - traitx
    - traity
    notes:
      iface: 署名だけ
    verdict: トレイトはメソッドの実装そのものをまとめた部品。インターフェースは署名だけ
  - short: 取り込む
    nodes:
      classa: inherit
      classb: trait
      classc: iface
    edges:
      parent>classa: inherit
      traitx>classb: trait
      iface>classc: iface
    focus:
    - classb
    notes:
      classa: extends
      classb: use
      classc: implements
    verdict: クラスの中でuseすると、トレイトのメソッドが取り込まれる
  - short: 使える
    focus:
    - classa
    - classb
    - classc
    notes:
      classb: 自分のメソッド
    verdict: 取り込んだメソッドは自分のものとして呼べる。インターフェースは自分で実装する
  - short: 組み合わせ
    edges:
      traity>classb: trait
    focus:
    - traitx
    - traity
    - classb
    verdict: ○ 親は1つだけの継承と違い、トレイトは2つ以上を1つのクラスへ集められる
  - short: 衝突解決
    focus:
    - traitx
    - traity
    notes:
      traitx: 同名なら
      traity: insteadofで指定
    verdict: 同名メソッドが衝突したらinsteadofで優先を明示する
  summary: トレイトは実装の部品を複数取り込める。継承の「親は1つ」を補う横断的な配り方。
tips:
- トレイトは単体ではインスタンス化できない。あくまでクラスへの取り込み専用
- 同名メソッドの衝突は自動解決されない。insteadofとasで優先と別名を指定する
- トレイトが使うプロパティは宣言側と取り込み側で型や初期値の整合に注意する
---

## 概要

PHPのクラス継承は親が1つだけのため、ログ出力のような横断的な機能を継承で配ると親クラスが肥大化する。トレイトはメソッドのまとまりを部品として定義し、`use`でクラスに取り込む仕組みで、複数を組み合わせられる。

## 基礎文法

```php
<?php
trait Loggable {
    public function log(string $message): void {
        echo "[LOG] {$message}
";
    }
}

class UserService {
    use Loggable;
}

$service = new UserService();
$service->log("開始");  // [LOG] 開始
```

複数取り込む場合は`use Loggable, Timestampable;`とカンマで並べる。同名メソッドが衝突した場合は`insteadof`で優先する側を指定し、`as`で別名も付けられる。

## つまずきやすい点

- トレイト自体はインスタンス化できない。あくまでクラスに取り込んで使う部品である
- 同名メソッドの優先順位は、クラス自身の定義、トレイト、親クラスの順である
- トレイトがプロパティを宣言し、取り込み側でも同名プロパティを宣言すると、互換性がない場合はエラーになる

## 実装例(コード)

```php
<?php
trait Greeting {
    public function hello(): string { return "こんにちは"; }
}
trait Farewell {
    public function bye(): string { return "さようなら"; }
}
class Speaker { use Greeting, Farewell; }

$s = new Speaker();
echo $s->hello() . " / " . $s->bye();
```
