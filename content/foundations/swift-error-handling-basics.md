---
name: エラー処理(throws/do-catch)の基礎
category: プログラミング言語
subcategory: Swift
summary: 失敗しうる関数にthrowsを付け、呼び出し側がtryとdo-catchで失敗時の行き先を決める仕組み。
operationSteps:
- label: Error型を定義する
  note: enumで失敗の種類を列挙する
- label: throws関数が失敗を投げる
  note: throwで処理を中断し、呼び出し側へ戻る
- label: tryで呼び出す
  note: 失敗しうる呼び出しにはtryが必須
- label: do-catchで受け止める
  note: catch節で種類ごとに分けて処理する
- label: try?やtry!を使い分ける
  note: 失敗をnilにするか、起きないと断言するか
visual:
  kind: graph
  directed: true
  question: throwされたエラーは、どこへ流れていく?
  legend:
  - key: ok
    label: 正常に進む
    tone: green
  - key: ng
    label: エラーで進む
    tone: pink
  nodes:
  - id: start
    label: 呼び出し
    x: 8
    y: 50
  - id: fn
    label: throws関数
    x: 38
    y: 50
  - id: ok
    label: 成功
    x: 78
    y: 18
  - id: catch
    label: catch節
    x: 78
    y: 82
  edges:
  - from: start
    to: fn
  - from: fn
    to: ok
  - from: fn
    to: catch
  steps:
  - nodes:
      start: ok
    focus:
    - start
    short: Error型
    verdict: 失敗の種類はErrorに準拠したenumで表す
  - nodes:
      fn: ng
    edges:
      start>fn: ok
    focus:
    - fn
    short: throw
    verdict: throwすると関数の残りは実行されず、エラーが呼び出し側へ戻る
  - edges:
      fn>ok: ok
    focus:
    - fn
    short: tryで呼ぶ
    verdict: tryを書いた呼び出しだけが、失敗を受け取る資格を持つ
  - nodes:
      catch: ng
    edges:
      fn>catch: ng
    focus:
    - catch
    short: catch
    verdict: ○ エラーはdoブロックを抜けて、対応するcatch節へ入る
  - nodes:
      ok: ok
    short: try?/try!
    verdict: try?は失敗をnilに変え、try!は失敗時に実行時エラーで落ちる
  summary: throwsで失敗の可能性を型に書き、tryとdo-catchで受け止める場所を決める。
tips:
- try!は失敗しない保証がある場所だけにし、通常はdo-catchで種類ごとに分ける
- エラーに付随情報が要るならenumの関連値に理由や対象を持たせるとよい
- 後片付けはdeferに書くと、throwで抜ける場合も必ず実行される
---

## 概要

Swiftのエラー処理は、失敗しうる関数に`throws`を付け、呼び出し側に`try`を強制することで、失敗の可能性をコード上に明示する仕組み。エラーが投げられると関数の実行はその場で中断し、最も近い`catch`節へ制御が移る。

## 基礎文法

```swift
enum LoadError: Error {
    case notFound
    case invalidFormat(line: Int)
}

func load() throws -> String {
    throw LoadError.notFound
}

do {
    let text = try load()
    print(text)
} catch LoadError.notFound {
    print("見つからない")
} catch {
    print("その他の失敗: \(error)")
}
```

`try?`は失敗を`nil`に変えてOptionalを返し、`try!`は失敗しないと断言して、実際に失敗すると実行時エラーになる。

## つまずきやすい点

- `throws`関数は`try`なしでは呼べない。`throws`関数の中では、do-catchで受け止めないエラーはさらに上の呼び出し側へ伝播する。受け止める場所をどこにするか設計が要る
- `try?`で潰すと失敗の理由が消える。理由で分岐したい場合はdo-catchを使う
- throwで抜ける経路でも後片付けが要る場合は`defer`に書くと、正常・異常どちらの出口でも実行される

## 実装例(コード)

```swift
// LoadErrorは上の例の定義を使う
func parseAge(_ text: String) throws -> Int {
    guard let age = Int(text) else {
        throw LoadError.invalidFormat(line: 1)
    }
    return age
}

let age = (try? parseAge("20")) ?? 0  // 失敗したら0
print(age)
```
