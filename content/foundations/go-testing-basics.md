---
name: go testによるテスト
category: プログラミング言語
subcategory: Go
summary: 標準のtestingパッケージで、_test.goファイルにTest関数を書き、go testで実行する。表形式のケースとサブテストが定石。
operationSteps:
  - label: "ケースを表にする"
    note: "入力と期待値をスライスに並べる。3つ目は失敗例として期待値をずらす"
  - label: "Test関数で表を回す"
    note: "_test.goのfunc TestXxx(t *testing.T)が表を順に実行する"
  - label: "t.Runで分けて実行する"
    note: "ケースごとに名前付きサブテストになる"
  - label: "期待と実際を比べる"
    note: "戻り値が期待値と合うか確認する"
  - label: "失敗を報告する"
    note: "t.Errorfで期待と実際を出す"
visual:
  kind: zones
  question: "表の3ケースは、go testでどう判定される?"
  legend:
    - { key: waiting, label: "未実行", tone: gray, mark: "待" }
    - { key: running, label: "実行中", tone: blue, mark: "走" }
    - { key: pass, label: "合格", tone: green, mark: "○" }
    - { key: fail, label: "失敗", tone: pink, mark: "×" }
  zones:
    - { id: table, label: "ケース表", note: "入力と期待値" }
    - { id: run, label: "t.Run", note: "サブテスト" }
    - { id: result, label: "判定", note: "go testの出力" }
  items:
    - { id: c1, label: "Add(1,2)=3" }
    - { id: c2, label: "Add(-1,1)=0" }
    - { id: c3, label: "Add(2,2)=5?" }
  steps:
    - { place: { c1: table, c2: table, c3: table }, state: { c1: waiting, c2: waiting, c3: waiting }, verdict: "入力と期待値を表に並べる。3つ目は失敗を見るため期待値をずらした例" }
    - { place: { c1: run }, state: { c1: running }, highlight: [c1], verdict: "TestAdd(t *testing.T)が表を回し始める" }
    - { place: { c1: result, c2: run }, state: { c1: pass, c2: running }, verdict: "t.Runで名前付きサブテストになり、個別に結果が出る" }
    - { place: { c2: result, c3: run }, state: { c2: pass, c3: running }, verdict: "期待値と実際の戻り値を比べる" }
    - { place: { c3: result }, state: { c3: fail }, highlight: [c3], verdict: "× 期待5に対し実際4ならt.Errorfで失敗として報告される" }
  summary: "表形式ケース+t.Runで、ケース追加は1行、失敗箇所はサブテスト名で分かる。"
tips:
  - "t.Errorfは続行、t.Fatalfはそのテストを打ち切る。前提が崩れたらFatalf"
  - "補助関数ではt.Helper()を呼ぶと、失敗位置が呼び出し側の行になる"
  - "go test -run TestAdd/負の数 のように、サブテストだけを選んで実行できる"
---

## 概要

Goのテストは標準ライブラリ`testing`と`go test`コマンドだけで完結する。テストファイルは`xxx_test.go`という名前で対象と同じパッケージに置き、`Test`で始まる関数を書く。外部のテストフレームワークは必須ではない。

## 基礎文法

```go
package calc

import "testing"

func TestAdd(t *testing.T) {
    got := Add(1, 2)
    if got != 3 {
        t.Errorf("Add(1, 2) = %d, want 3", got)
    }
}
```

- 関数名は`TestXxx`、引数は`*testing.T`を1つ取る
- アサーション用の関数は標準にない。`if`で比べて`t.Errorf`で報告するのが基本
- `t.Errorf`は記録して続行、`t.Fatalf`はそのテスト関数を打ち切る

## よくある誤解

- テストが失敗しても、プログラムが例外で落ちるわけではない。失敗は`t.Error`系の呼び出しで記録される
- `BenchmarkXxx`や`ExampleXxx`も同じ`_test.go`に書ける。ベンチマークと、出力まで検証される使用例である

## つまずきやすい点

- ケースを関数ごとに複製すると増やすのが億劫になる。入力と期待値の表(テーブル駆動テスト)にして`t.Run`で回すのが定石
- サブテストを並列化する`t.Parallel()`を使う場合、ループ変数の捕捉に注意が要る(Goの版によって挙動が変わった箇所でもある)
- 失敗メッセージに「実際」と「期待」の両方を書かないと、原因の切り分けが遅くなる

## 実装例(コード)

```go
func TestAdd(t *testing.T) {
    tests := []struct {
        name string
        a, b int
        want int
    }{
        {"正の数", 1, 2, 3},
        {"負の数", -1, 1, 0},
        {"ゼロ", 0, 0, 0},
    }
    for _, tt := range tests {
        t.Run(tt.name, func(t *testing.T) {
            if got := Add(tt.a, tt.b); got != tt.want {
                t.Errorf("Add(%d, %d) = %d, want %d", tt.a, tt.b, got, tt.want)
            }
        })
    }
}
```

図では失敗報告を見るため3つ目を`Add(2, 2)=5`にずらしているが、このコード例は3ケースとも合格する形である。

## まとめ

`_test.go`に`TestXxx(t *testing.T)`を書き、`go test`で回す。表形式ケースと`t.Run`のサブテストで、追加のしやすさと失敗箇所の特定を両立させる。
