---
name: コレクション(Array・Dictionary・Set)
category: プログラミング言語
subcategory: Swift
summary: 順序のあるArray、キーで引くDictionary、重複のないSetの3つが基本。いずれも値型で、コピーしても元に影響しない。
operationSteps:
  - label: "Arrayで順序を持つ"
    note: "添字でアクセスし、重複も許す"
  - label: "Dictionaryでキーから引く"
    note: "キーは一意で、結果はオプショナル"
  - label: "Setで重複を除く"
    note: "同じ要素は1つだけ残る"
  - label: "コピーしても独立する"
    note: "値型なので元の変更に影響されない"
  - label: "要素の型がそろう"
    note: "Array<Int>のように要素型が決まる"
visual:
  kind: zones
  question: "同じ値を入れても、3つのコレクションで何が違う?"
  arrows: false
  legend:
    - { key: ordered, label: "順序あり", tone: blue, mark: "順" }
    - { key: keyed, label: "キーで引く", tone: violet, mark: "鍵" }
    - { key: unique, label: "重複なし", tone: green, mark: "一" }
  zones:
    - { id: array, label: "Array", note: "[1, 2, 2]" }
    - { id: dict, label: "Dictionary", note: "[\"a\": 1]" }
    - { id: set, label: "Set", note: "Set([1, 2])" }
  items:
    - { id: arr, label: "[1, 2, 2] 3要素" }
    - { id: dic, label: "dict[\"a\"] = 1" }
    - { id: st, label: "Set([1, 2]) 2要素" }
    - { id: copy, label: "コピー側だけ変更" }
  steps:
    - { place: { arr: array }, state: { arr: ordered }, highlight: [arr], verdict: "Arrayは順序を持ち、2が2回入っても3要素のまま" }
    - { place: { dic: dict }, state: { dic: keyed }, highlight: [dic], verdict: "Dictionaryはキーで引き、無いキーの結果はnil(オプショナル)" }
    - { place: { st: set }, state: { st: unique }, highlight: [st], verdict: "○ Setは重複を除くので、1・2・2を入れても2要素になる" }
    - { place: { copy: array }, state: { copy: ordered }, verdict: "値型なので、コピー側を変更しても元のArrayは変わらない" }
    - { zoneFocus: [array, dict, set], verdict: "○ どれも要素の型が決まっており、Anyなどを指定しない限り違う型は混ぜられない" }
  summary: "順序ならArray、キー検索ならDictionary、重複排除ならSet。いずれも値型で独立にコピーされる。"
tips:
  - "Dictionaryの添字アクセスはオプショナルを返す。既定値付きのdict[key, default:]も使える"
  - "Arrayの範囲外アクセスはクラッシュする。firstやindicesで安全に扱う"
  - "SetとDictionaryのキーはHashableである必要がある"
---

## 概要

Swiftの基本コレクションは3つ。順序を持って並ぶ`Array`、キーと値の対応で引く`Dictionary`、重複のない要素の集合`Set`である。いずれも要素の型が決まっており(`Array<Int>`など)、要素型を`Any`やプロトコル型にしない限り、違う型の要素は混ぜられない。

もう1つの共通点は値型であること。変数へ代入したり関数へ渡したりすると論理的にはコピーされ、コピー側を変更しても元には影響しない(実装上は必要になるまで実体を共有する最適化がある)。

## 基礎文法

```swift
var scores = [80, 90, 90]        // Array<Int>: 重複OK、順序あり
scores.append(70)
print(scores[0])                 // 80

var ages = ["Aoi": 20, "Ren": 22] // Dictionary<String, Int>
print(ages["Aoi"] ?? 0)           // 20。無いキーはnilなので既定値を付ける

var tags: Set<String> = ["swift", "ios", "swift"]
print(tags.count)                 // 2。重複は1つにまとまる
```

## よくある誤解

- `Dictionary`と`Set`の要素の並び順は保証されない。順序が必要なら`Array`を使うか、キーをソートして取り出す
- コレクションは参照型ではない。`var b = a`の後に`b`を変更しても`a`は変わらない

## つまずきやすい点

- `Array`の範囲外添字アクセスは実行時クラッシュになる。`first`や`indices`、範囲チェックで守る
- `Dictionary`の添字アクセスはオプショナルを返す。`dict[key, default: 0]`で既定値付きの取得もできる
- `Set`の要素と`Dictionary`のキーは`Hashable`でなければならない

## 実装例(コード)

```swift
var scores = [80, 90, 90]
var copy = scores
copy.append(70)
print(scores.count, copy.count) // 3 4: 元は変わらない

let unique = Set(scores)
print(unique.count)             // 2: 80と90だけ
print(scores.contains(90))      // true
```

## まとめ

順序は`Array`、キー検索は`Dictionary`、重複排除は`Set`。値型なのでコピーは独立し、要素の型はそろう。
