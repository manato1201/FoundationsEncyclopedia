---
name: オプショナル型の基礎
category: プログラミング言語
subcategory: Swift
masteryBadge: done
summary: 「値があるかもしれないし、ないかもしれない」ことを型システムで表現するSwiftの中核機能。
operationSteps:
  - label: "?を付けてオプショナルにする"
    note: "Int? は、値があるか、nilの型"
  - label: "nilかどうかを確認する"
    note: "値が入っているかを、調べる"
  - label: "if letで安全に取り出す"
    note: "値があるときだけ、取り出して使う"
  - label: "??で既定の値を使う"
    note: "nilのときの、代わりの値を指定する"
  - label: "!での強制アンラップは避ける"
    note: "nilだと、実行時にクラッシュする"
visual:
  kind: zones
  question: nicknameがnilのとき、取り出し方はどうなる?
  arrows: false
  legend:
    - key: nil
      label: nil
      tone: gray
      mark: 無
    - key: value
      label: 値あり
      tone: green
      mark: 有
    - key: fallback
      label: 既定値
      tone: amber
      mark: 代
    - key: crash
      label: クラッシュ
      tone: pink
      mark: ×
  zones:
    - id: box
      label: String? の箱
      note: nickname
    - id: use
      label: 使う場所
      note: 非オプショナル
    - id: else
      label: nilのときの行き先
  items:
    - id: nick
      label: nickname
    - id: disp
      label: displayName
  steps:
    - short: '?を付ける'
      place:
        nick: box
      state:
        nick: nil
      highlight:
        - nick
      verdict: String?は値かnilのどちらか。いまはnilが入っている
    - short: 確認
      place:
        nick: box
      zoneFocus:
        - box
      verdict: △ そのままでは非オプショナルとして使えない。if letや??で、nilの場合の行き先を決めて取り出す
    - short: if let
      place:
        nick: else
      state:
        nick: nil
      verdict: ○ nilなのでif letの中には入らず、未設定の側へ進む
    - short: '??'
      place:
        disp: use
      state:
        disp: fallback
      highlight:
        - disp
      verdict: ○ nickname ?? "名無し" で、displayNameは「名無し」になる
    - short: '!は避ける'
      place:
        nick: else
      state:
        nick: crash
      verdict: × nilに!で強制アンラップすると実行時にクラッシュする
  summary: 値の有無を型で表し、if letか??で安全に取り出す。!は最後の手段。
tips:
  - '!で落とす前に、if letやguard letでnilの場合の行き先を書けないか確かめる'
  - 関数冒頭でguard letを使い、nilなら早く返して残りを非オプショナルで書くと読みやすくなる
  - a?.b?.cのような長い連鎖は、どこでnilになったか分かりにくいので途中で分けて確かめるとよい
---

## 概要

Swiftのオプショナル型(`Optional<T>`、`T?`と書く)は、「値が存在するか、存在しないか(`nil`)」を型として明示する仕組み。KotlinのNull安全性と同様、値の有無をコンパイラに保証させることで、nilにまつわる実行時エラーを大幅に減らす。

## 基礎文法

```swift
var nickname: String? = nil // オプショナル: nilを許容する
var name: String = "Player" // 非オプショナル: nilを代入できない

// オプショナルバインディング(if let): nilでなければ中身を取り出して使う
if let nickname = nickname {
    print("ニックネーム: \(nickname)")
} else {
    print("ニックネーム未設定")
}

// nil合体演算子: nilの場合のデフォルト値を指定
let displayName = nickname ?? "名無し"
```

## つまずきやすい点

- `!`(強制アンラップ)は、オプショナルを「絶対にnilではない」と決めつけて中身を取り出す。実際にnilだった場合は実行時クラッシュになるため、確信が持てる場面(Interface Builder経由の`@IBOutlet`等の特殊な文脈)以外では避けるべき
- `guard let`は「nilならこの関数から早期returnする」というガード節のパターンで頻出する。`if let`とは異なり、アンラップした値をその後のスコープ全体で使い続けられる点が特徴
- オプショナルの連鎖(`a?.b?.c`)は途中のどこか1つでもnilなら全体がnilになる。エラーの発生箇所を特定しにくくなることがあるため、複雑な連鎖は分割して書いた方がデバッグしやすい

## 実装例(コード)

```swift
func greet(name: String?) {
    guard let name = name else {
        print("名前が指定されていません")
        return
    }
    print("こんにちは、\(name)さん") // ここではnameは非オプショナルとして使える
}
```
