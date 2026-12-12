---
name: Sealed Classes
category: プログラミング言語
subcategory: Kotlin
masteryBadge: next
summary: 継承できるサブクラスをコンパイル時に限定し、when式での網羅性チェックを可能にするKotlinの機能。
operationSteps:
  - label: "sealedで継承を限定する"
    note: "直接のサブクラスを、同じモジュールかつ同じパッケージの中に限る"
  - label: "取りうる型を列挙する"
    note: "結果の種類(成功・失敗など)を、サブクラスとして定義する"
  - label: "when式で分岐する"
    note: "型ごとに、処理を書く"
  - label: "網羅性がチェックされる"
    note: "すべての型を扱っているかを、コンパイラが確認する"
  - label: "型を追加すると漏れが検出される"
    note: "新しい型を足すと扱い漏れが分かる。when式ではコンパイルエラーになる"
visual:
  items:
    - id: state
      label: FetchState
      note: sealed class
    - id: loading
      label: Loading
      note: 読み込み中
      parent: state
    - id: error
      label: Error
      note: messageを持つ
      parent: state
    - id: ready
      label: Ready
      note: itemsを持つ
      parent: state
    - hidden: true
      id: auth
      label: AuthError
      note: 後から追加
      parent: state
  kind: tree
  legend:
    - key: known
      label: whenで扱い済み
      mark: 済
      tone: green
    - key: missing
      label: 扱いが漏れた型
      mark: 漏
      tone: pink
  mode: tree
  question: FetchStateに新しい型を足すと、when式はどうなる?
  steps:
    - focus:
        - state
      short: sealedで限定
      verdict: 直接のサブクラスは同じモジュールかつ同じパッケージの中だけに限られる
    - focus:
        - loading
        - error
        - ready
      short: 型を列挙
      verdict: 取りうる型はLoading・Error・Readyの3つに定まる
    - run:
        - loading
        - error
        - ready
      short: whenで分岐
      state:
        error: known
        loading: known
        ready: known
      verdict: when式で3型それぞれの処理を書く
    - focus:
        - state
      short: 網羅性チェック
      verdict: ○ elseなしでも全型を扱えているとコンパイラが確認する
    - focus:
        - auth
      reveal:
        - auth
      short: 型を追加
      state:
        auth: missing
      verdict: × AuthErrorを足すと、扱い漏れのwhenがコンパイルエラーになる
  summary: sealedは取りうる型を閉じることで、whenの網羅性チェックと追加時の漏れ検出を可能にする。
tips:
  - when式にはelseを付けない。付けると新しい型が黙って吸収され漏れに気づけない
  - 外部の利用者に型を足させる設計ではsealedにせず、open classやインターフェースにする
  - 状態の種類が増えたら、コンパイルエラーの出たwhenを順に直すと対応漏れを潰せる
---

## 概要

`sealed class`(またはKotlin 1.5以降の`sealed interface`)は、その直接のサブクラスを同じモジュールかつ同じパッケージ内に限定するクラス。TypeScriptの[タグ付きユニオン](/foundations/typescript-discriminated-unions)やRustの[enumとmatch](/foundations/rust-pattern-matching)に近い発想で、「ありうる全パターン」をコンパイラが把握できるようにする。

## 基礎文法

```kotlin
sealed class FetchState {
    object Loading : FetchState()
    data class Error(val message: String) : FetchState()
    data class Ready(val items: List<String>) : FetchState()
}

fun describe(state: FetchState): String = when (state) {
    is FetchState.Loading -> "読み込み中"
    is FetchState.Error -> "エラー: ${state.message}"
    is FetchState.Ready -> "${state.items.size}件"
    // elseブロックは不要。全パターンを網羅していればコンパイラがチェックしてくれる
}
```

## つまずきやすい点

- 通常の(`sealed`でない)継承では、`when`式が全サブクラスを網羅しているかコンパイラは検証できない。`sealed`にすることで初めて「新しいサブクラスを追加したのに、既存の`when`式の対応が漏れている」ことをコンパイルエラーとして検出できるようになる
- `when`式に`else`ブランチを付けてしまうと、この網羅性チェックの恩恵が失われる。将来サブクラスが増えても`else`が黙って吸収してしまい、対応漏れに気づけなくなる
- `sealed class`の直接のサブクラスは同じモジュールかつ同じパッケージ内に限定されるため、ライブラリの利用者が独自のサブクラスを追加するような拡張性は意図的に持たない設計になっている。外部からの拡張を想定するなら通常の`open class`やインターフェースを使うべき

## 実装例(コード)

```kotlin
// 新しいサブクラスAuthErrorを追加すると、既存のdescribe()がコンパイルエラーになり対応漏れを防げる
data class AuthError(val code: Int) : FetchState()
```
