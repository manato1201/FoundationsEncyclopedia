---
name: UObjectのガベージコレクションの基礎
category: ツール別
subcategory: UnrealEngine
summary: 参照されなくなったUObjectをエンジンが自動で回収する仕組み。参照の持ち方を間違えると、使っている最中に消える。
operationSteps:
- label: ルートからたどる
  note: 回収の起点になる参照から、到達できるものを印付けする
- label: 到達できるものは残る
  note: 参照の連鎖でつながっているUObjectは保持される
- label: 到達できないものを見つける
  note: どこからも参照されていないものが回収候補になる
- label: 候補を回収する
  note: 候補は破棄され、メモリが解放される
- label: 弱参照は無効になる
  note: 回収されたものを指す弱参照は、無効として扱う
visual:
  kind: graph
  question: どのUObjectが回収され、どれが残る?
  legend:
  - key: keep
    label: 保持される
    tone: green
    mark: 残
  - key: collect
    label: 回収される
    tone: pink
    mark: 回
  nodes:
  - id: root
    label: ルート
    x: 8
    y: 50
  - id: mgr
    label: 管理役
    x: 32
    y: 50
  - id: enemy
    label: 敵
    x: 56
    y: 30
  - id: weapon
    label: 武器
    x: 82
    y: 30
  - id: orphan
    label: 孤立
    x: 56
    y: 78
  - id: child
    label: その子
    x: 82
    y: 78
  edges:
  - from: root
    to: mgr
  - from: mgr
    to: enemy
  - from: enemy
    to: weapon
  - from: orphan
    to: child
  directed: true
  steps:
  - short: ルートから
    nodes:
      root: keep
    focus:
    - root
    verdict: 回収の起点(ルート)から参照をたどって、到達できるものを印付けする
  - short: 到達できる
    nodes:
      mgr: keep
      enemy: keep
      weapon: keep
    edges:
      root>mgr: keep
      mgr>enemy: keep
      enemy>weapon: keep
    verdict: 管理役→敵→武器と参照がつながっているので、この連鎖は全部残る
  - short: 孤立を見つける
    nodes:
      orphan: collect
      child: collect
    focus:
    - orphan
    - child
    verdict: 孤立したものは、その子を参照していても、ルートから到達できない
  - short: 回収する
    edges:
      orphan>child: collect
    verdict: 到達できない孤立とその子が回収され、メモリが解放される
  - short: 弱参照
    focus:
    - orphan
    - child
    verdict: ○ 弱参照は保持の対象にならない。回収後は無効になるので、使う前に有効性を確認する
  summary: ルートから到達できるものだけが残る。参照をUPROPERTYで持たないと、使っている最中に消えうる。
tips:
- UObjectへの参照はUPROPERTY付きで持ち、回収の対象として認識される形にするとよい
- 保持したくない参照は弱参照にし、使う前に有効性を確認してから触るとよい
- 消えるはずのものが残るときは、どこから参照が残っているかをたどって確かめる
---

## 概要

UnrealのUObjectは、参照されなくなるとガベージコレクション(GC)で自動的に回収される。エンジンは起点(ルート)から参照をたどり、到達できるものを保持し、到達できないものを破棄する。C++の通常のポインタで持っているだけでは「参照している」とみなされない点が、つまずきの中心になる。

## 仕組み

- `UPROPERTY`を付けた参照はGCに認識され、参照先が保持される
- `UPROPERTY`のない生ポインタはGCに認識されず、参照先が回収されてもポインタだけが残る
- 弱参照(`TWeakObjectPtr`)は保持の対象にならず、回収後は無効になる。使う前に有効性を確認する
- 明示的に保持したいものはルートへ追加する方法もあるが、解除を忘れると残り続ける

## つまずきやすい点

- 生ポインタでUObjectを持ち続けると、回収後に無効なポインタを触ってクラッシュする
- 逆に、不要になった参照を残し続けると回収されず、メモリが増え続ける
- 配列やマップに入れた参照も、コンテナ自体が`UPROPERTY`でなければ認識されない

## 実装例(コード)

```cpp
UPROPERTY()
UTexture2D* Icon; // GCに認識され、保持される

TWeakObjectPtr<AEnemy> Target; // 保持しない弱参照

void UseTarget()
{
    if (Target.IsValid()) // 回収されていないか確認してから使う
    {
        Target->TakeDamage(10);
    }
}
```
