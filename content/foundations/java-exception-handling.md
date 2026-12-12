---
name: 例外処理(try-catch-finally)
category: プログラミング言語
subcategory: Java
masteryBadge: next
summary: エラーの発生と、その後始末を分離して記述するための仕組み。検査例外と非検査例外の区別がJava特有。
operationSteps:
  - label: tryブロックを実行する
    note: 例外が発生しうる処理をtryブロックで囲む
  - label: 例外が発生したらcatchへ移る
    note: 発生した例外の型に一致するcatchブロックが実行される
  - label: finallyブロックが実行される
    note: 例外の有無に関わらず必ず実行される(リソース解放等に使う)
  - label: try-with-resourcesなら自動クローズされる
    note: AutoCloseableを実装したリソースは、finallyを書かなくても自動的にクローズされる
visual:
  kind: trace
  language: java
  question: ファイルが無いとき、try・catch・finallyはどの順で動く?
  code: |-
    try {
        FileReader reader = new FileReader("data.txt");
        // 読み込み処理
    } catch (FileNotFoundException e) {
        System.err.println("ファイルが見つかりません");
    } finally {
        System.out.println("必ず実行される");
    }
    try (FileReader r = new FileReader("data.txt")) {
        // 読み込み処理
    } catch (IOException e) { }
  vars:
    - id: reader
      label: reader
    - id: state
      label: 処理の状態
  panes:
    - vars
    - output
  steps:
    - short: try
      line: 2
      set:
        state: tryを実行中
      verdict: data.txtが無いと、FileReaderの生成でFileNotFoundExceptionが発生する
    - short: catch
      line: 5
      set:
        state: catchへ移った
      output: ファイルが見つかりません
      verdict: 型が一致するcatchが実行され、tryの残りは飛ばされる
    - short: finally
      line: 7
      set:
        state: finallyを実行
      output: 必ず実行される
      verdict: ○ 例外の有無に関わらずfinallyは必ず実行される
    - short: 自動クローズ
      line: 9
      set:
        reader: 生成に成功したrは自動でcloseされる
        state: try-with-resources
      verdict: ○ 生成に成功したAutoCloseableはfinallyなしで自動クローズ。生成失敗時は閉じる物が無い
  summary: tryで失敗したら型の合うcatchへ移り、finallyは必ず通る。検査例外はcatchかthrowsが必須。
tips:
  - catchで何もしない握りつぶしは避け、最低限ログを残すか無視する理由をコメントに書く
  - finallyの中でreturnするとtry側の戻り値を上書きするので、後始末の副作用だけに留める
  - 開いたリソースはtry-with-resourcesの括弧に入れ、閉じ忘れを仕組みで防ぐとよい
---

## 概要

Javaの例外処理は`try`/`catch`/`finally`で構成される。加えてJavaには他の多くの言語にはない「検査例外(checked exception)」という概念があり、`IOException`のような検査例外は、呼び出し元でキャッチするかメソッドシグネチャで`throws`宣言することがコンパイラによって強制される。

## 基礎文法

```java
try {
    FileReader reader = new FileReader("data.txt");
    // ファイル読み込み処理
} catch (FileNotFoundException e) {
    System.err.println("ファイルが見つかりません: " + e.getMessage());
} finally {
    System.out.println("この処理は例外の有無に関わらず必ず実行される");
}
```

- **検査例外**: `IOException`等。呼び出し元でのキャッチまたは`throws`宣言が必須
- **非検査例外**: `RuntimeException`のサブクラス(`NullPointerException`等)。キャッチは任意で、プログラミングミスに起因することが多い

## つまずきやすい点

- `catch (Exception e) {}`のように例外を握りつぶす(何もしない)コードは、後から原因不明のバグの温床になる。最低限ログに出力するか、意図的に無視する理由をコメントで明示するべき
- 検査例外を安易に`RuntimeException`でラップして「握りつぶし」の手間を回避する設計は、呼び出し元がエラーの可能性に気づけなくなるリスクがある。検査例外の強制力を活かすか、あえて非検査例外に統一するかはチームの設計方針として決める必要がある
- `finally`ブロックの中で`return`すると、`try`/`catch`側の`return`値を上書きしてしまう。意図しない挙動になりやすいため、`finally`はリソース解放のような副作用のみに使うのが安全

## 実装例(コード)

```java
// try-with-resources: AutoCloseableを実装したリソースを自動的にクローズする
try (FileReader reader = new FileReader("data.txt")) {
    // ...
} catch (IOException e) {
    logger.error("読み込み失敗", e);
}
```
