---
name: スマートポインタ(unique_ptr/shared_ptr)
category: プログラミング言語
subcategory: C++
masteryBadge: done
summary: RAIIの原則をメモリ管理に適用した、生ポインタのnew/deleteを代替する標準ライブラリの仕組み。
operationSteps:
  - label: "newとdeleteの問題を知る"
    note: "生ポインタは、delete の忘れや、二重解放が起きやすい"
  - label: "unique_ptrで所有者を1つにする"
    note: "1つの所有者だけが持つ。スコープを抜けると、自動で解放される"
  - label: "shared_ptrで共有する"
    note: "参照を数えて、最後の持ち主が手放すと、解放される"
  - label: "makeで作る"
    note: "make_unique や make_shared で、安全に作る"
  - label: "循環参照に注意する"
    note: "shared_ptr どうしが互いに持つと、解放されない。weak_ptr で防ぐ"
visual:
  kind: graph
  directed: true
  question: 誰が持ち主で、最後に誰が解放する?
  legend:
    - key: unique
      label: unique_ptr(所有者1つ)
      tone: blue
      mark: '1'
    - key: shared
      label: shared_ptr(共有)
      tone: green
      mark: 共
    - key: obj
      label: ヒープ上の実体
      tone: violet
      mark: 実
    - key: leak
      label: 解放されない
      tone: pink
      mark: ×
    - key: link
      label: 所有している
      tone: gray
      mark: —
  nodes:
    - id: raw
      label: 生ptr
      x: 8
      'y': 10
    - id: rawObj
      label: 敵?
      x: 8
      'y': 45
    - id: enemy
      label: enemy
      x: 32
      'y': 10
      hidden: true
    - id: enemyObj
      label: Enemy
      x: 32
      'y': 45
      hidden: true
    - id: tex1
      label: tex
      x: 58
      'y': 10
      hidden: true
    - id: tex2
      label: tex2
      x: 82
      'y': 10
      hidden: true
    - id: texObj
      label: Texture
      x: 70
      'y': 45
      hidden: true
    - id: aObj
      label: A
      x: 42
      'y': 85
      hidden: true
    - id: bObj
      label: B
      x: 66
      'y': 85
      hidden: true
  edges:
    - from: raw
      to: rawObj
    - from: enemy
      to: enemyObj
      hidden: true
    - from: tex1
      to: texObj
      hidden: true
    - from: tex2
      to: texObj
      hidden: true
    - from: aObj
      to: bObj
      hidden: true
    - from: bObj
      to: aObj
      hidden: true
  steps:
    - short: 生ポインタ
      nodes:
        raw: leak
        rawObj: leak
      edges:
        raw>rawObj: link
      notes:
        rawObj: delete忘れ?
      focus:
        - raw
        - rawObj
      verdict: △ 生ポインタはdelete忘れと二重解放が起きやすい。持ち主が曖昧
    - short: unique_ptr
      nodes:
        enemy: unique
        enemyObj: obj
      edges:
        enemy>enemyObj: link
      notes:
        enemyObj: 所有者1つ
      focus:
        - enemy
        - enemyObj
      verdict: unique_ptrは所有者が1つだけ。コピー不可で、抜けると自動解放
    - short: shared_ptr
      nodes:
        tex1: shared
        tex2: shared
        texObj: obj
      edges:
        tex1>texObj: link
        tex2>texObj: link
      notes:
        texObj: 参照カウント2
      focus:
        - tex1
        - tex2
        - texObj
      verdict: shared_ptrは参照を数える。2人で持てばカウント2、最後の1人で解放
    - short: makeで作る
      notes:
        enemy: make_unique
        tex1: make_shared
      focus:
        - enemy
        - tex1
      verdict: ○ make_unique / make_sharedで作るのが安全な定石
    - short: 循環参照
      nodes:
        aObj: leak
        bObj: leak
      edges:
        aObj>bObj: link
        bObj>aObj: link
      notes:
        aObj: カウント1のまま
        bObj: カウント1のまま
      focus:
        - aObj
        - bObj
      verdict: × AとBがshared_ptrで持ち合うとカウントが0にならない。片側はweak_ptrにする
  summary: 所有者が1つならunique_ptr、共有するならshared_ptr。循環参照はweak_ptrで断ち切る。作成はmake_unique / make_shared。
tips:
  - まずunique_ptrで考え、共有が本当に必要な所だけshared_ptrにするとよい
  - 親がshared_ptrで共有される親子関係では、子から親へはweak_ptrにして循環参照を断ち切るとよい
  - 所有権を移したいときはコピーでなくstd::moveを使うとよい
---

## 概要

スマートポインタは、ヒープ上に確保したオブジェクトの所有権と生存期間を自動管理するクラステンプレート。`std::unique_ptr`は単一の所有者のみを許し、`std::shared_ptr`は参照カウントにより複数の所有者を許す。いずれも[RAII](/foundations/cpp-raii)の考え方に基づく。

## 基礎文法

```cpp
#include <memory>

std::unique_ptr<Enemy> enemy = std::make_unique<Enemy>();
// enemyはこのスコープを抜けると自動的に破棄される。コピー不可、ムーブのみ可能

std::shared_ptr<Texture> texture = std::make_shared<Texture>("player.png");
std::shared_ptr<Texture> texture2 = texture; // 参照カウントが2になる
// 両方のshared_ptrがスコープを抜けた時点でTextureが破棄される
```

## つまずきやすい点

- `shared_ptr`同士が循環参照(AがBを、BがAを保持する)すると、参照カウントが0にならず、どちらも解放されないメモリリークになる。循環を断ち切りたい側には`std::weak_ptr`を使う
- `unique_ptr`はコピーできない(コピーコンストラクタが削除されている)。所有権を移動したい場合は`std::move`を使う必要がある
- `shared_ptr`は参照カウントの更新自体にアトミック操作のコストがかかるため、単一の所有者しか必要ない場面で安易に`shared_ptr`を使うと、`unique_ptr`より不必要に遅くなることがある

## 実装例(コード)

```cpp
std::unique_ptr<Enemy> spawnEnemy() {
    auto enemy = std::make_unique<Enemy>();
    return enemy; // ムーブされて呼び出し元へ所有権が移る
}

auto e = spawnEnemy();
```
