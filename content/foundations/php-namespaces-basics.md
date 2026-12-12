---
name: 名前空間の基礎
category: プログラミング言語
subcategory: PHP
summary: クラス名の衝突を避けるための階層的な区分け。Composerのオートローディングとも密接に関わる。
operationSteps:
  - label: "namespaceを宣言する"
    note: "ファイルの先頭に、namespace 名前; を書く"
  - label: "クラスが名前空間に属する"
    note: "同じクラス名でも、名前空間が違えば、別物になる"
  - label: "useで短い別名を付ける(読み込みはオートロード)"
    note: "use で、完全な名前を、短く使えるようにする。クラスファイルの読み込み自体は行わない"
  - label: "オートロードと対応させる"
    note: "ComposerにPSR-4の対応を登録し、名前空間とフォルダをそろえると自動で読み込まれる"
  - label: "名前の衝突を避ける"
    note: "複数のライブラリを使っても、クラス名が衝突しない"
visual:
  kind: graph
  directed: true
  question: App\Models\UserとApp\Controllers\Userは、なぜ衝突しない?
  legend:
    - key: model
      label: Models側
      tone: blue
      mark: M
    - key: ctrl
      label: Controllers側
      tone: amber
      mark: C
    - key: svc
      label: Services側
      tone: green
      mark: S
    - key: ext
      label: 外部ライブラリ
      tone: gray
      mark: 外
  nodes:
    - id: userM
      label: User
      x: 20
      'y': 25
    - id: userC
      label: User
      x: 20
      'y': 75
    - id: ctrl
      label: Ctrl
      x: 55
      'y': 75
    - id: svc
      label: Svc
      x: 55
      'y': 25
    - id: repo
      label: Repo
      x: 85
      'y': 25
    - id: vendor
      label: Vendor
      x: 85
      'y': 50
    - id: userV
      label: User
      x: 85
      'y': 75
  edges:
    - from: ctrl
      to: userM
      label: use
    - from: svc
      to: userM
      label: use
    - from: svc
      to: repo
      label: as Repo
    - from: userV
      to: userC
      label: 同名でも別
  steps:
    - short: 宣言
      verdict: ○ namespace App\Models; でUserの住所が決まる
      nodes:
        userM: model
      notes:
        userM: App\Models\User
      focus:
        - userM
    - short: 同名
      verdict: ○ Controllers側のUserは住所が違うので別物になる
      nodes:
        userC: ctrl
      notes:
        userC: App\Controllers\User
      focus:
        - userM
        - userC
    - short: use
      verdict: ○ use App\Models\User; で短いUserと書ける
      nodes:
        ctrl: ctrl
      edges:
        ctrl>userM: ctrl
      focus:
        - ctrl
    - short: 対応
      verdict: ○ ComposerにPSR-4の対応を登録し、名前空間とフォルダをそろえると自動で読み込まれる
      nodes:
        svc: svc
        repo: svc
      edges:
        svc>userM: svc
        svc>repo: svc
      notes:
        repo: UserRepository
      focus:
        - svc
        - repo
    - short: 衝突回避
      verdict: ○ 外部ライブラリのUserとも住所が違えば衝突しない
      nodes:
        vendor: ext
        userV: ext
      edges:
        userV>userC: ext
      notes:
        userV: Vendor\User
        userC: App\Controllers\User
      focus:
        - vendor
        - userV
        - userC
  summary: クラス名は名前空間とセットで初めて一意になる
tips:
  - useを忘れたときは完全修飾名で書けるが、まずuseの追加漏れを疑って確かめるとよい。
  - 新しいクラスはPSR-4の登録に沿ってフォルダと名前空間をそろえ、オートロードが効くか確かめるとよい。
  - 同名クラスが増えたら、asで別名を付けてどちらのUserか読める形にするとよい。
---

## 概要

名前空間(namespace)は、クラス・関数・定数を階層的なグループに分け、異なるライブラリ間で同名のクラスが衝突するのを防ぐ仕組み。PHPの名前空間はバックスラッシュ`\`で区切られ、多くの場合ディレクトリ構造と対応する(PSR-4規約)。

## 基礎文法

```php
<?php
namespace App\Models;

class User {
    // ...
}
```

```php
<?php
namespace App\Controllers;

use App\Models\User; // 別の名前空間のクラスに短い別名を付ける(読み込みはオートロード)

class UserController {
    public function show(): User {
        return new User();
    }
}
```

## つまずきやすい点

- `use`で短い別名を付け忘れると、そのスコープ内では完全修飾名(`\App\Models\User`のようにバックスラッシュから書く)でしか参照できない。IDEの自動補完に頼らず手書きすると忘れやすい
- Composerの`composer.json`にPSR-4のプレフィックスとディレクトリの対応を登録し、名前空間とディレクトリ構造をそろえていないと、オートローディングが機能せず「クラスが見つからない」エラーになる
- グローバル名前空間の関数(`strlen`等のPHP組み込み関数)は、名前空間内からでも`\`を付けずにそのまま呼べる。逆に自作の名前空間付き関数と組み込み関数が同名の場合、意図しない方が呼ばれることがあるため注意が必要

## 実装例(コード)

```php
<?php
namespace App\Services;

use App\Models\User;
use App\Repositories\UserRepository as Repo; // asでエイリアスを付けられる

class UserService {
    public function __construct(private Repo $repo) {}
}
```
