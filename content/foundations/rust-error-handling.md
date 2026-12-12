---
name: Result型によるエラーハンドリング
category: プログラミング言語
subcategory: Rust
summary: 例外ではなく戻り値の型として成功/失敗を表現し、コンパイラにエラー処理を強制させる仕組み。
operationSteps:
  - label: "関数がResult<T, E>を返す"
    note: 成功ならOk(T)、失敗ならErr(E)を返す
  - label: 呼び出し側がmatchで分岐する
    note: OkとErrのどちらであるかに応じて処理を分ける
  - label: ?演算子で即座に伝播させる
    menuPath: "let content = std::fs::read_to_string(path)?;"
    note: Errなら即座に呼び出し元へエラーを返し、Okなら中身を取り出して続行する
  - label: 呼び出し元も同様にエラーを処理する
    note: "Resultへの?はResultを返す関数で、Optionへの?はOptionを返す関数で使う"
visual:
  kind: sequence
  question: divide(10.0, 0.0) の失敗は、誰がどう受け取る?
  legend:
    - key: call
      label: 呼び出し
      tone: blue
      mark: 呼
    - key: ok
      label: Ok(成功)
      tone: green
      mark: ○
    - key: err
      label: Err(失敗)
      tone: pink
      mark: ×
    - key: prop
      label: '?で伝播'
      tone: amber
      mark: '?'
  actors:
    - id: main
      label: 呼び出し側
      note: matchで分岐する
    - id: divide
      label: divide
      note: Result<f64, String>
    - id: read
      label: read_config
      note: '?を使う関数'
  messages:
    - id: callDiv
      from: main
      to: divide
      label: divide(10.0, 0.0)
      key: call
    - id: errDiv
      from: divide
      to: main
      label: Err("ゼロ除算はできません")
      note: 例外ではなく戻り値
      key: err
    - id: matchIt
      from: main
      to: main
      label: matchでErr側を実行
      note: 未使用だと警告が出る
      key: err
    - id: callRead
      from: main
      to: read
      label: read_config()
      key: call
    - id: qProp
      from: read
      to: main
      label: '? がErrをそのまま返す'
      note: Okなら中身を取り出して続行
      key: prop
    - id: handle
      from: main
      to: main
      label: 呼び出し元もResultで処理
      note: mainもResultを返す形にできる
      key: ok
  steps:
    - short: Resultを返す
      send:
        - callDiv
        - errDiv
      verdict: 成功はOk(T)、失敗はErr(E)。divide(10.0, 0.0) はErrを返す
    - short: matchで分岐
      send:
        - matchIt
      state:
        main: err
      verdict: ○ 呼び出し側はOkとErrの両方を書く。処理を忘れると警告が出る
    - short: '?で伝播'
      send:
        - callRead
        - qProp
      state:
        read: prop
      verdict: read_to_string(path)? は、Errなら即return、Okなら中身を取り出して続行
    - short: 呼び出し元も処理
      send:
        - handle
      state:
        main: ok
      verdict: 'Resultへの?はResultを返す関数で使う（Optionへの?はOptionを返す関数）。失敗は型のまま上へ伝わる'
  summary: 例外機構はなく、通常の失敗はResultのErrとして返る（unwrap等のpanicは別）。matchで分岐するか、?で呼び出し元へ伝播させる。
tips:
  - unwrap() を見つけたら、本番では match か ? に置き換えられないか確かめるとよい。
  - '? が使えないと怒られたら、その関数自体がResultを返す形になっているか確かめる。'
  - 値が無いのが正常ならOption、失敗として伝えたいならResultと使い分けるとよい。
---

## 概要

Rustには例外機構がなく、失敗する可能性のある処理は`Result<T, E>`型(成功時は`Ok(T)`、失敗時は`Err(E)`)を返す。呼び出し側はこの`Result`を必ず何らかの形で処理しなければならず(未使用の警告が出る)、[Goのエラーハンドリング](/foundations/go-error-handling)に近い明示性を持つが、型システムによってより強く保証される。

## 基礎文法

```rust
fn divide(a: f64, b: f64) -> Result<f64, String> {
    if b == 0.0 {
        return Err("ゼロ除算はできません".to_string());
    }
    Ok(a / b)
}

match divide(10.0, 0.0) {
    Ok(value) => println!("結果: {}", value),
    Err(message) => println!("エラー: {}", message),
}
```

- `?`演算子: `Result`がエラーなら即座に呼び出し元へエラーを伝播させ、成功なら中身を取り出す糖衣構文

## つまずきやすい点

- `.unwrap()`は`Result`が`Err`だった場合に即座にパニック(プログラムのクラッシュ)を起こす。プロトタイピング中は便利だが、本番コードで安易に多用すると、想定外の入力でクラッシュしやすい脆いコードになる
- `?`演算子は対象と関数の戻り値が対応する必要がある。`Result`への`?`は`Result`を返す関数で、`Option`への`?`は`Option`を返す関数で使う。`main`関数でそのまま使いたい場合は`main`の戻り値を`Result<(), Box<dyn Error>>`にする必要がある
- `Option<T>`(値があるかないか)と`Result<T, E>`(成功か失敗か、失敗理由付き)は似ているが目的が異なる。「値が存在しないことがエラーそのものなのか、単に無いのが正常な状態なのか」で使い分ける

## 実装例(コード)

```rust
fn read_config() -> Result<Config, io::Error> {
    let content = std::fs::read_to_string("config.toml")?; // エラーなら即座にreturn
    let config = parse_config(&content)?;
    Ok(config)
}
```
