---
name: Collectionsフレームワークの基礎
category: プログラミング言語
subcategory: Java
masteryBadge: review
summary: List/Set/Mapという3つの基本インターフェースを軸にした、Java標準のコレクション体系。
operationSteps:
  - label: "3つの基本を知る"
    note: "List(順序あり)・Set(重複なし)・Map(キーと値)"
  - label: "目的に合う型を選ぶ"
    note: "並び順が必要ならList、重複を避けたいならSet、検索ならMap"
  - label: "実装クラスを選ぶ"
    note: "ArrayList・HashSet・HashMap など、実装を選ぶ"
  - label: "追加・取得・削除をする"
    note: "add・get・remove などで、要素を操作する"
  - label: "拡張forで順に処理する"
    note: "for (var x : list) で、すべての要素を回る"
visual:
  kind: compare
  question: Aliceを2回入れたら、List・Set・Mapはどうなる?
  columns:
    - id: list
      label: List
      tag: ArrayList
      tone: blue
      units:
        count: 4
        cols: 4
        label: 要素(順序あり)
    - id: set
      label: Set
      tag: HashSet
      tone: green
      units:
        count: 4
        cols: 4
        label: 要素(重複なし)
    - id: map
      label: Map
      tag: HashMap
      tone: amber
      units:
        count: 4
        cols: 4
        label: キー→値の組
  steps:
    - short: 3つの基本
      cells:
        list:
          lit: 2
          order: row
          text: Alice, Bobの順に並ぶ
        set:
          lit: 2
          order: row
          text: Alice, Bobが入る
        map:
          lit: 2
          order: row
          text: Alice→100, Bob→80
      verdict: Listは順序、Setは重複なし、Mapはキーと値の対応
    - short: 型を選ぶ
      cells:
        list:
          lit: 2
          order: all
          mark: good
          text: 並び順と添字が要るならList
        set:
          lit: 2
          order: all
          mark: good
          text: 重複を避けたいならSet
        map:
          lit: 2
          order: all
          mark: good
          text: 名前で引きたいならMap
      verdict: 目的で3つの基本インターフェースから選ぶ
    - short: 実装を選ぶ
      cells:
        list:
          lit: 2
          order: all
          text: ArrayListは添字アクセスが速い
          note: 途中への挿入・削除は遅い
        set:
          lit: 2
          order: all
          text: HashSetは重複を自動で排除
        map:
          lit: 2
          order: all
          text: HashMapは挿入順を保証しない
          note: 順序が要るならLinkedHashMap
      verdict: 実装クラスで速さと順序の性質が決まる
    - short: 追加・取得
      cells:
        list:
          lit: 3
          order: row
          text: addでAliceが2つ目にも入る
        set:
          lit: 2
          order: all
          mark: good
          text: addしてもAliceは1つのまま
        map:
          lit: 2
          order: all
          text: putでAliceの値が上書きされる
      verdict: ○ 同じAliceの再追加で、Listだけ増えSetとMapは増えない
    - short: 拡張for
      cells:
        list:
          lit: 3
          order: row
          text: 'for (var x : list)で順に回る'
        set:
          lit: 2
          order: row
          text: 順序の保証なく回る
        map:
          lit: 2
          order: row
          text: 'for (var e : map.entrySet())でキーと値を組で回る'
      verdict: △ 走査中の削除はConcurrentModificationException。Iteratorのremoveを使う
  summary:
    title: 3つの基本の使い分け
    columns:
      - List
      - Set
      - Map
    rows:
      - label: 重複
        cells:
          - 可
          - 不可
          - キーは不可
      - label: 順序
        cells:
          - あり
          - 実装次第
          - 実装次第
      - label: 引き方
        cells:
          - 添字
          - 有無の判定
          - キー
tips:
  - 迷ったらArrayListを既定にし、途中への挿入削除が多いと測れてからLinkedListを検討する
  - equalsを上書きするならhashCodeもそろえる。同一性で判定するならどちらも定義しない
  - 走査しながら消したいときは拡張forをやめ、Iteratorのremoveで消すと例外を避けられる
---

## 概要

JavaのCollectionsフレームワークは、複数の要素を扱うためのインターフェースと実装クラスの体系。用途に応じて`List`(順序付き、重複可)、`Set`(重複なし)、`Map`(キーと値の対応)という3つの基本インターフェースから選ぶ。

## 基礎文法

```java
List<String> names = new ArrayList<>();  // 順序付き、インデックスアクセス可、重複可
names.add("Alice");

Set<String> uniqueNames = new HashSet<>(); // 重複を自動的に排除する
uniqueNames.add("Alice");

Map<String, Integer> scores = new HashMap<>(); // キー→値の対応
scores.put("Alice", 100);
```

- `ArrayList`: 内部的に配列を使う。ランダムアクセスは速いが、途中への挿入・削除は遅い
- `LinkedList`: 内部的に連結リストを使う。途中への挿入・削除は速いが、ランダムアクセスは遅い
- `HashMap`: ハッシュテーブルベース。挿入順序は保証されない
- `LinkedHashMap`: 挿入順序を保持するHashMap

## つまずきやすい点

- `ArrayList`と`LinkedList`のどちらを使うべきかは、実際のアクセスパターン(ランダムアクセスが多いか、挿入削除が多いか)に依存する。「連結リストの方が挿入が速いから常に有利」という思い込みは誤りで、多くの実務ケースでは`ArrayList`の方がキャッシュ効率がよく総合的に速いことが多い
- `HashMap`のキーに使うオブジェクトは、`equals()`と`hashCode()`を一貫して(両方とも、あるいはどちらも定義しない形で)オーバーライドする必要がある。片方だけオーバーライドすると、意図した通りにキーの一致判定が行われなくなる
- for-eachループでコレクションを走査しながら要素を削除すると`ConcurrentModificationException`が発生する。走査中に削除したい場合は`Iterator`の`remove()`メソッドを使う必要がある

## 実装例(コード)

```java
Iterator<String> it = names.iterator();
while (it.hasNext()) {
    String name = it.next();
    if (name.isEmpty()) {
        it.remove(); // 走査中でも安全に削除できる
    }
}
```
