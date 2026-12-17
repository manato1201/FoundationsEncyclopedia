---
name: 正規表現とreモジュール
category: プログラミング言語
subcategory: Python
summary: "パターンで文字列を検索・抽出・置換する正規表現を、reモジュールの基本操作で使う。"
operationSteps:
  - label: "raw文字列でパターンを書く"
    note: "r'...'でバックスラッシュをそのまま渡す"
  - label: "searchで部分一致を探す"
    note: "文字列のどこかに一致すればマッチが返る"
  - label: "名前付きグループで抽出する"
    note: "groupdictで部品ごとに取り出せる"
  - label: "findallで全部拾う"
    note: "グループが無ければ一致部分、1つならその中身、複数なら組の一覧が返る"
  - label: "subで置換する"
    note: "後方参照で捕まえた部品を並べ替える"
visual:
  kind: trace
  question: "2026-12-16から年・月・日を、どう部品ごとに取り出す?"
  language: python
  code: |
    import re

    text = "date: 2026-12-16"
    m = re.search(
        r"(?P<year>\d{4})-(?P<month>\d{2})-(?P<day>\d{2})", text)
    print(m.groupdict())
    print(re.findall(r"\d+", "a12 b3 c456"))
    print(re.sub(r"(\d{4})-(\d{2})-(\d{2})", r"\3/\2/\1", "2026-12-16"))
  vars:
    - { id: m, label: "m(searchの結果)" }
    - { id: parts, label: "抽出した部品" }
    - { id: out, label: "置換の結果" }
  panes: [vars, output]
  steps:
    - short: "パターン"
      line: 5
      set: { m: "まだ検索していない" }
      verdict: "r'...'のraw文字列で、\\dなどのバックスラッシュをそのまま渡す"
    - short: "search"
      line: 4
      set: { m: "match '2026-12-16'" }
      verdict: "searchは文字列の途中にある一致も見つける"
    - short: "抽出"
      line: 6
      set: { parts: "{year: '2026', month: '12', day: '16'}" }
      output: "{'year': '2026', 'month': '12', 'day': '16'}"
      verdict: "名前付きグループ(?P<year>...)で、部品を名前で取り出せる"
    - short: "全部拾う"
      line: 7
      set: { parts: "['12', '3', '456']" }
      output: "['12', '3', '456']"
      verdict: "グループの無いfindallは、一致した部分をすべて一覧で返す"
    - short: "置換"
      line: 8
      set: { out: "'16/12/2026'" }
      output: "16/12/2026"
      verdict: "○ subの後方参照\\3/\\2/\\1で、捕まえた部品を並べ替えて置換する"
  summary: "searchで探し、グループで部品に分け、findallとsubで拾う・置き換えるのが基本の流れ。"
tips:
  - "パターンはraw文字列r'...'で書き、バックスラッシュの二重解釈によるずれを防ぐ。"
  - "全体が一致すべき検証にはsearchでなくfullmatchを使い、部分一致で通してしまわない。"
  - "同じパターンを繰り返し使うならre.compileで一度だけ組み立て、名前を付けて再利用する。"
---

## 概要

正規表現は、文字列のパターンを記号で表して検索・抽出・置換を行う仕組みで、Pythonでは標準ライブラリ`re`を使う。`\d`は数字、`{4}`は4回の繰り返し、`(...)`は部品として捕まえるグループ、といった部品を組み合わせて「日付らしい並び」のような形を指定する。

## 基礎文法

```python
import re

text = "date: 2026-12-16"
m = re.search(r"(?P<year>\d{4})-(?P<month>\d{2})-(?P<day>\d{2})", text)
print(m.groupdict())  # {'year': '2026', 'month': '12', 'day': '16'}
print(re.findall(r"\d+", "a12 b3 c456"))  # ['12', '3', '456']
print(re.sub(r"(\d{4})-(\d{2})-(\d{2})", r"\3/\2/\1", "2026-12-16"))
# 16/12/2026
```

- `search`は部分一致、`match`は先頭からの一致、`fullmatch`は全体の一致。一致しなければ`None`が返る。`findall`は、捕捉グループが1つあるとその中身の一覧、複数あるとグループの組(タプル)の一覧を返し、一致全体は返らない
- パターンは`r"..."`のraw文字列で書くと、バックスラッシュをそのまま正規表現へ渡せる
- 繰り返し使うパターンは`re.compile()`で組み立てておくと、意図に名前を付けられる

## 実装例(コード)

```python
import re

print(re.search(r"<.+>", "<a><b>").group(0))   # <a><b>(欲張りに最長)
print(re.search(r"<.+?>", "<a><b>").group(0))  # <a>(?で最短)
print(bool(re.fullmatch(r"[a-z]+", "abc")))    # True
print(bool(re.fullmatch(r"[a-z]+", "abc1")))   # False
print(bool(re.search(r"\bcat\b", "concatenate")))  # False(単語境界)
```

## よくある誤解

- `search`は部分一致なので、入力全体の検証に使うと前後の余分な文字を見逃す。全体が一致すべき場面では`fullmatch`を使う
- `.+`や`.*`は既定で欲張り(最長一致)。`<a><b>`に対して`<.+>`は全体に一致する。最短にしたいときは`.+?`のように`?`を付ける
- 文字列パターンでは`\d`などがUnicodeの数字にも一致する。ASCIIだけに限りたい場合はその旨を明示する必要がある
- 入れ子の繰り返しなど書き方によっては、入力次第で極端に遅くなることがある。複雑なパターンは対象を絞って使う

## まとめ

`search`で探し、グループで部品に分け、`findall`で拾い、`sub`で置き換える。raw文字列・一致範囲(`fullmatch`)・欲張りさの3点を押さえれば、定型の抽出と置換を安全に書ける。
