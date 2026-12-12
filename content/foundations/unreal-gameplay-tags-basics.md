---
name: Gameplay Tagsの基礎(Unreal Engine)
category: ツール別
subcategory: UnrealEngine
summary: 階層をもつ名前(タグ)で、状態や属性を表して、条件の判定を整理する。
operationSteps:
  - label: タグを定義する
    note: "Status.Burning のように、ドットで階層を作った名前を、プロジェクトに登録する"
  - label: オブジェクトにタグを持たせる
    note: キャラクターやアイテムに、状態や属性を表すタグを持たせる
  - label: タグで条件を判定する
    note: 「このタグを持っているか」で、状態を判定する。親のタグでまとめて判定もできる
  - label: タグを追加・削除して状態を変える
    note: 状態が変わったら、タグを追加・削除して、現在の状態を表す
  - label: ほかの仕組みと組み合わせる
    note: Gameplay Ability Systemなど、タグを前提にした仕組みと組み合わせて使う
visual:
  items:
    - id: status
      label: Status
      tag: 親タグ
    - id: burning
      label: Status.Burning
      parent: status
    - id: frozen
      label: Status.Frozen
      parent: status
    - hidden: true
      id: char
      label: キャラクター
      tag: 持ち主
    - hidden: true
      id: gas
      label: GASの発動条件
      tag: 連携
  kind: tree
  legend:
    - key: owned
      label: 持っている
      mark: 持
      tone: amber
    - key: match
      label: 判定に一致
      mark: ○
      tone: green
    - key: nomatch
      label: 一致しない
      mark: ×
      tone: gray
  mode: tree
  question: Statusで判定すると、BurningとFrozenはどうなる?
  steps:
    - focus:
        - status
      short: 定義
      values:
        burning: 燃えている
        frozen: 凍っている
      verdict: Statusの下にBurningとFrozenを階層で登録する
    - focus:
        - char
        - burning
      reveal:
        - char
      short: 持たせる
      state:
        burning: owned
      values:
        char: Burningを保持
      verdict: キャラクターはStatus.Burningを持っている
    - focus:
        - status
      short: 判定
      state:
        burning: match
        frozen: nomatch
        status: match
      values:
        frozen: 持っていない
        status: 親で判定→一致
      verdict: ○ 親のStatusで判定するとBurning保持でも一致する
    - focus:
        - frozen
      short: 状態変更
      state:
        burning: nomatch
        frozen: owned
      values:
        burning: 削除した
        char: Frozenを保持
        frozen: 追加した
      verdict: 燃焼が終わり凍結したら、Burningを消してFrozenを足す
    - focus:
        - gas
      reveal:
        - gas
      short: 連携
      state:
        gas: match
      values:
        gas: Frozen中は発動不可
      verdict: ○ GAS側はFrozenタグを見てアビリティを止められる
  summary: 子タグを持っていれば親タグでの判定に一致する(逆は一致しない)。範囲を意図どおりに決めることが大事。
  valueLabel: 状態
tips:
  - 親タグで判定する前に、その下の子タグすべてに一致してよい範囲か確かめる
  - タグ名はコードへ直接書かず、定義した一覧から参照して綴り違いを防ぐとよい
  - 階層は後から変えにくいので、StatusやItemなど分類の方針を最初に決めておく
---

## 概要

Gameplay Tagsは、Unreal Engineで、**階層を持つ名前**(タグ)を使って、状態や属性を表す仕組み。たとえば、`Status.Burning`(燃えている)、`Status.Frozen`(凍っている)のように、ドットで区切って分類する。文字列の比較やフラグの管理より、整理しやすい。

## 基礎文法

| 要素           | 役割                                           |
| -------------- | ---------------------------------------------- |
| タグ           | 階層付きの名前(`Status.Burning`)               |
| タグのコンテナ | オブジェクトが持つ、タグの集合                 |
| 判定           | 特定のタグを持つか、親のタグに属するかを調べる |

## つまずきやすい点

- 親のタグ(`Status`)で判定すると、その下のタグ(`Status.Burning`など)も一致する。意図したとおりの範囲かを確認する
- タグ名の綴りを間違えると、一致しない。コード中の文字列を直接書かず、定義した一覧から参照する
- 階層は、あとから変えにくい。最初に、分類の方針を決めておく

## 実装例(コード)

```cpp
// タグを持っているかを判定する(タグ名は例)
FGameplayTag Burning = FGameplayTag::RequestGameplayTag(FName("Status.Burning"));
// 実務ではタグ名を直接書かず、定義した一覧(Native Gameplay Tag等)から参照して綴り違いを防ぐ
if (OwnedTags.HasTag(Burning))
{
    // 燃えている状態の処理
}
```
