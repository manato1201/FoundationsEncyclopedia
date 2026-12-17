---
name: encoding/jsonによるJSON変換
category: プログラミング言語
subcategory: Go
summary: 構造体とJSONを相互変換する標準パッケージ。公開フィールドだけが対象で、構造体タグでキー名や省略を制御する。
operationSteps:
  - label: "構造体を定義する"
    note: "公開フィールドにjsonタグでキー名を付ける"
  - label: "値を作る"
    note: "変換したい構造体の値を用意する"
  - label: "MarshalでJSONにする"
    note: "[]byteとerrorが返る"
  - label: "結果とerrorを確認する"
    note: "omitemptyや非公開フィールドの扱いを見る"
  - label: "Unmarshalで戻す"
    note: "ポインタを渡して中身を埋める"
visual:
  kind: trace
  language: go
  question: "構造体はJSONになって、また構造体に戻る?"
  panes: [vars, output]
  code: |-
    type User struct {
        Name string `json:"name"`
        Age  int    `json:"age,omitempty"`
        pass string
    }
    u := User{Name: "Aoi", Age: 0, pass: "secret"}
    b, err := json.Marshal(u)
    fmt.Println(string(b), err)
    var v User
    err = json.Unmarshal(b, &v)
    fmt.Println(v.Name, v.Age)
  vars:
    - { id: u, label: "u" }
    - { id: b, label: "b ([]byte)" }
    - { id: err, label: "err" }
    - { id: v, label: "v" }
  steps:
    - { line: 1, set: { u: "User型を定義" }, short: "定義", verdict: "公開フィールドName・Ageにタグを付け、passは小文字で非公開" }
    - { line: 6, set: { u: "{Aoi 0 secret}" }, short: "値を作る", verdict: "Ageは0、passにsecretが入った値を作る" }
    - { line: 7, set: { b: "{\"name\":\"Aoi\"}", err: "nil" }, short: "Marshal", verdict: "○ omitemptyでAge=0は省かれ、非公開のpassも出ない" }
    - { line: 8, output: "{\"name\":\"Aoi\"} <nil>", short: "確認", verdict: "Marshalは[]byteとerrorを返す。文字列化して表示できる" }
    - { line: 11, set: { v: "{Aoi 0 }", err: "nil" }, output: "Aoi 0", short: "Unmarshal", verdict: "○ ポインタ&vを渡すと中身が埋まる。無いキーはゼロ値のまま" }
  summary: "公開フィールド+タグが変換の約束。MarshalとUnmarshalはどちらもerror確認が必須。"
tips:
  - "小文字フィールドはJSONに出ない。出したい値は大文字にしてタグで名前を付ける"
  - "omitemptyはゼロ値を省く。0やfalseを送りたい場面では付けない"
  - "未知のキーを弾きたいときはDecoderのDisallowUnknownFieldsを使う"
---

## 概要

`encoding/json`は、Goの値とJSONを相互変換する標準パッケージ。構造体の公開フィールドがJSONのキーに対応し、構造体タグ`` `json:"name"` ``でキー名や省略のしかたを指定する。

## 基礎文法

```go
type User struct {
    Name string `json:"name"`
    Age  int    `json:"age,omitempty"` // ゼロ値(0)ならキーを省く
    pass string                        // 非公開: JSONに出ない
}

b, err := json.Marshal(User{Name: "Aoi", pass: "secret"})
// b は {"name":"Aoi"} という []byte

var u User
err = json.Unmarshal(b, &u) // ポインタを渡して中身を埋める
```

- `Marshal(v)`: 値をJSONの`[]byte`にする
- `Unmarshal(data, &v)`: JSONを値へ戻す。渡すのはポインタ
- タグの`-`(`json:"-"`)は、そのフィールドを変換対象から外す

## よくある誤解

- 小文字始まりのフィールドは、タグを付けてもJSONに出ない。公開が前提である
- JSONに無いキーはエラーにならず、対応するフィールドはゼロ値のまま残る。逆に、構造体に無いキーは既定では無視される

## つまずきやすい点

- 型が合わないJSON(数値の場所に文字列など)を`Unmarshal`するとエラーになる。errorの確認を省略しない
- `map[string]interface{}`へ読み込むと、数値は原則`float64`になる。整数として扱いたい場合は構造体へ読み込む方が安全
- ストリームから読む場合は`json.Decoder`、書く場合は`json.Encoder`が使える

## 実装例(コード)

```go
package main

import (
    "encoding/json"
    "fmt"
)

type User struct {
    Name string `json:"name"`
    Age  int    `json:"age,omitempty"`
}

func main() {
    b, err := json.Marshal(User{Name: "Aoi"})
    if err != nil {
        panic(err)
    }
    fmt.Println(string(b)) // {"name":"Aoi"}

    var u User
    if err := json.Unmarshal([]byte(`{"name":"Ren","age":20}`), &u); err != nil {
        panic(err)
    }
    fmt.Println(u.Name, u.Age) // Ren 20
}
```

## まとめ

公開フィールドとタグが変換の約束で、`Marshal`/`Unmarshal`はどちらもerrorを返す。非公開フィールドは出ず、無いキーはゼロ値、という既定を押さえる。
