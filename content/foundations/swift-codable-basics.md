---
name: Codableの基礎
category: プログラミング言語
subcategory: Swift
summary: JSONなどの外部データとSwiftの型を、プロパティ名の対応で自動変換する仕組み。Decodableで読み、Encodableで書く。
operationSteps:
- label: 型にCodableを付ける
  note: structにCodableを付けると変換の対象になる
- label: JSONを受け取る
  note: キーとプロパティ名が対応するデータが届く
- label: decodeで型に変換する
  note: JSONDecoderがキーを見て値を入れる
- label: 通常の値として使う
  note: 型の付いたプロパティとして安全に扱える
- label: encodeでJSONに戻す
  note: JSONEncoderで同じキー名のJSONに戻せる(整形やキー順は設定による)
visual:
  kind: zones
  question: "JSONのキーと値は、decodeでどこへ入る?"
  arrows: false
  legend:
    - { key: raw, label: "JSONの値", tone: amber, mark: "文" }
    - { key: typed, label: "型付きの値", tone: green, mark: "型" }
    - { key: empty, label: "未設定のプロパティ", tone: gray, mark: "空" }
  zones:
    - { id: json, label: "JSON", note: "キーと値の組" }
    - { id: model, label: "struct User", note: "型付きプロパティ" }
  items:
    - { id: jname, label: "\"name\": \"Aki\"" }
    - { id: jage, label: "\"age\": 20" }
    - { id: sname0, label: "name: String(未設定)" }
    - { id: sage0, label: "age: Int(未設定)" }
    - { id: sname, label: "name: String = \"Aki\"" }
    - { id: sage, label: "age: Int = 20" }
  steps:
    - short: "型に付ける"
      place: { jname: null, jage: null, sname0: model, sage0: model, sname: null, sage: null }
      state: { sname0: empty, sage0: empty }
      zoneFocus: [model]
      verdict: "UserにCodableを付け、nameとageを変換対象にする"
    - short: "JSONが届く"
      place: { jname: json, jage: json }
      state: { jname: raw, jage: raw }
      zoneFocus: [json]
      verdict: "JSON側は文字列キーと値の組で、型の保証はない"
    - short: "decode"
      place: { sname0: null, sage0: null, sname: model, sage: model }
      state: { sname: typed, sage: typed }
      highlight: [jname, jage, sname, sage]
      verdict: "○ キー名が一致するプロパティへ、型を確かめて値が入る"
    - short: "値として使う"
      highlight: [sname, sage]
      zoneFocus: [model]
      verdict: "user.ageはIntとして扱え、文字列との取り違えは起きない"
    - short: "encode"
      highlight: [jname, jage]
      zoneFocus: [json]
      verdict: "encodeすれば、structの値は同じキー名のJSONに戻る"
  summary: "キー名とプロパティ名の対応で、JSONと型付きの値を相互変換する。"
tips:
- JSONのキーがsnake_caseならkeyDecodingStrategyのconvertFromSnakeCaseを使う
- 欠けることがある項目はOptionalにしないと、キー欠落でdecode全体が失敗する
- CodingKeysを書く場合は対象プロパティを列挙し、変えたい項目だけキー名を指定する
---

## 概要

`Codable`は、JSONなどの外部表現とSwiftの型を相互変換するためのプロトコル。読む側が`Decodable`、書く側が`Encodable`で、両方をまとめた別名が`Codable`である。プロパティ名とキーが一致していれば、変換コードは自動生成される。

## 基礎文法

```swift
struct User: Codable {
    let name: String
    let age: Int
}

let data = Data(#"{"name":"Aki","age":20}"#.utf8)
let user = try JSONDecoder().decode(User.self, from: data)
print(user.name, user.age)  // Aki 20

let encoded = try JSONEncoder().encode(user)  // JSONに戻る
```

キー名がプロパティ名と違う場合は`CodingKeys`で対応を指定する。

```swift
struct User: Codable {
    let userName: String
    enum CodingKeys: String, CodingKey { case userName = "user_name" }
}
```

## つまずきやすい点

- JSONにキーが無い、型が違う(数値のはずが文字列)などの不一致があると、decodeはエラーで失敗する。欠落しうる項目はOptional(`String?`など)にする
- JSON側に余分なキーがあっても無視される。逆に型側の非Optionalプロパティに対応するキーが無いと失敗する
- 日付やデータ型は既定の戦略で変換されるため、形式が合わない場合は`dateDecodingStrategy`などを指定する

## 実装例(コード)

```swift
struct Article: Codable {
    let title: String
    let tags: [String]
    let subtitle: String?  // 無いことがある項目
}

let json = Data(#"{"title":"入門","tags":["swift"]}"#.utf8)
let article = try JSONDecoder().decode(Article.self, from: json)
print(article.title, article.tags.count, article.subtitle ?? "なし")
```
