---
name: 委譲(by)の基礎
category: プログラミング言語
subcategory: Kotlin
summary: 実装を別のオブジェクトに任せる仕組みをbyで書く。インターフェースの実装委譲と、by lazyのようなプロパティ委譲がある。
operationSteps:
- label: 委譲先を用意する
  note: インターフェースを実装したオブジェクトを作る
- label: byで委譲を宣言する
  note: クラス宣言にby 委譲先と書く
- label: 呼び出しが転送される
  note: 自分で書いていないメソッドは委譲先へ回る
- label: 必要な部分だけ上書きする
  note: 上書きしたメソッドは自分の実装が優先される
- label: プロパティも委譲できる
  note: by lazyで初回アクセス時にだけ初期化する
visual:
  kind: sequence
  question: "委譲したクラスへの呼び出しは、どこで処理される?"
  legend:
    - { key: impl, label: "委譲先の実装", tone: blue, mark: "実" }
    - { key: decl, label: "byの宣言・委譲", tone: violet, mark: "by" }
    - { key: call, label: "呼び出し", tone: amber, mark: "呼" }
    - { key: own, label: "自分の実装", tone: green, mark: "✓" }
  actors:
    - { id: caller, label: "呼び出し側", note: "Reportを使う" }
    - { id: report, label: "Report", note: "委譲元" }
    - { id: console, label: "ConsolePrinter", note: "Printer実装・委譲先" }
    - { id: lazy, label: "by lazy", note: "プロパティ委譲" }
  messages:
    - { id: prep, from: console, to: console, label: "print/titleの実装", note: "Printerを実装した委譲先を用意", key: impl }
    - { id: decl, from: report, to: report, label: "Printer by p", note: "class Report(p: Printer) : Printer by p", key: decl }
    - { id: callprint, from: caller, to: report, label: "print(text)", key: call }
    - { id: fwdprint, from: report, to: console, label: "print(text)を転送", note: "自分で書いていないメソッド", key: impl }
    - { id: calltitle, from: caller, to: report, label: "title()", key: call }
    - { id: owntitle, from: report, to: report, label: "上書きしたtitle()", note: "\"報告書\"を返す。委譲先へ行かない", key: own }
    - { id: heavy, from: report, to: lazy, label: "heavyへ初回アクセス", key: call }
    - { id: init, from: lazy, to: report, label: "初期化して返す", note: "2回目以降は保持した値", key: decl }
  steps:
    - short: "委譲先を用意"
      send: [prep]
      state: { console: impl }
      verdict: "Printerを実装したConsolePrinterを委譲先にする"
    - short: "byで宣言"
      send: [decl]
      state: { report: decl }
      verdict: "class Report(p: Printer) : Printer by p と書く"
    - short: "転送される"
      send: [callprint, fwdprint]
      state: { console: impl }
      verdict: "○ 自分で書いていないprint(text)は、Reportから委譲先へそのまま転送される"
    - short: "上書き優先"
      send: [calltitle, owntitle]
      state: { report: own }
      verdict: "title()は委譲先へ行かず、自分で上書きした実装が優先される"
    - short: "by lazy"
      send: [heavy, init]
      state: { lazy: decl }
      verdict: "プロパティも委譲でき、by lazyは初回アクセス時だけ初期化する"
  summary: "byで実装を委譲先に任せ、自分で書いた部分だけ上書きできる。"
tips:
- 委譲先のメソッドから自分を呼び返しても、委譲元の上書きは経由しない点に注意
- by lazyは既定でスレッドセーフ。不要ならLazyThreadSafetyMode.NONEで軽くできる
- 継承でなく委譲にすると、委譲先を差し替えて振る舞いを変えられる
---

## 概要

委譲は、クラスの実装を別のオブジェクトに任せる仕組み。Kotlinでは`by`キーワードで言語機能として書ける。インターフェースの実装を丸ごと委譲する形と、`by lazy`のようにプロパティの取得・設定を委譲する形がある。

## 基礎文法

```kotlin
interface Printer {
    fun print(text: String)
    fun title(): String
}

class ConsolePrinter : Printer {
    override fun print(text: String) = println(text)
    override fun title() = "コンソール"
}

class Report(p: Printer) : Printer by p {
    override fun title() = "報告書"  // ここだけ上書き
}
```

`Report`は`print(text)`を書いていないが、`by p`により委譲先へ転送される。プロパティ委譲の代表は`by lazy`で、初回アクセス時にだけ初期化が走る。

```kotlin
val heavy: String by lazy { loadHeavyData() }  // 使うまで読み込まない
```

## つまずきやすい点

- 委譲先のメソッドの中で他のメソッドを呼んでも、委譲元で上書きした実装は経由しない。継承のオーバーライドとは動きが違う
- `by lazy`は既定でスレッドセーフな初期化を行う。単一スレッドでしか使わないなら`LazyThreadSafetyMode.NONE`で軽くできる
- 委譲先をコンストラクタで受け取る形にすると、テスト時に差し替えやすくなる。継承より結合が緩い

## 実装例(コード)

```kotlin
class Logger(private val printer: Printer) : Printer by printer {
    override fun print(text: String) {
        printer.print("[LOG] $text")  // 前置きを付けて委譲先へ
    }
}
```
