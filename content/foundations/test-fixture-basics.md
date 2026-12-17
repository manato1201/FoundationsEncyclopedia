---
name: テストフィクスチャの基礎
category: Framework
subcategory: テスト・CI
summary: テストの前後で必要な準備と後片付けを共通化する仕組み。各テストが独立した同じ初期状態から始められるようにする。
operationSteps:
- label: 準備を用意する
  note: テスト用のデータや接続など、前提条件を組み立てる
- label: テストに渡す
  note: 準備したものをテスト関数の引数として受け取る
- label: テストを実行する
  note: 本体は検証に集中し、準備の手順を繰り返さない
- label: 後片付けをする
  note: 成功・失敗にかかわらず、作ったものを確実に片付ける
- label: 範囲を選ぶ
  note: テストごと・モジュールごとなど、共有する範囲を決める
visual:
  kind: sequence
  question: 準備と後片付けは、テストの前後でどう回る?
  legend:
  - { key: setup, label: 準備, tone: blue, mark: 準 }
  - { key: run, label: 実行と検証, tone: green, mark: 検 }
  - { key: teardown, label: 後片付け, tone: amber, mark: 片 }
  actors:
  - { id: framework, label: テスト基盤 }
  - { id: fixture, label: フィクスチャ }
  - { id: test, label: テスト本体 }
  - { id: db, label: テスト用DB }
  messages:
  - { id: request, from: framework, to: fixture, label: フィクスチャを要求, key: setup }
  - { id: create, from: fixture, to: db, label: テーブルと初期データを作成, key: setup }
  - { id: give, from: fixture, to: test, label: 接続を引数で渡す, key: setup }
  - { id: verify, from: test, to: db, label: 操作して結果を検証, key: run }
  - { id: cleanup, from: fixture, to: db, label: データを削除して接続を閉じる, key: teardown }
  steps:
  - short: 準備を用意
    send: [request, create]
    state: { fixture: setup }
    verdict: 前提条件の組み立てをフィクスチャに集約する
  - short: テストに渡す
    send: [give]
    verdict: テストは引数で受け取るだけで、準備の手順を知らなくてよい
  - short: 実行する
    send: [verify]
    state: { test: run }
    verdict: 本体は検証に集中できる
  - short: 後片付け
    send: [cleanup]
    state: { fixture: teardown }
    verdict: 失敗しても後片付けが走り、次のテストに影響を残さない
  - short: 範囲を選ぶ
    state: { framework: setup }
    verdict: ○ 共有範囲を広げるほど速くなるが、テスト同士の干渉に注意が要る
  summary: 準備と後片付けを共通化するのがフィクスチャ。各テストが独立した初期状態から始まることで、順序依存の失敗を防ぐ。
tips:
- 後片付けは失敗時にも走る形にし、資源の取り残しを防ぐ。
- 共有範囲を広げると速くなるが、テスト同士が干渉しやすくなる。
- フィクスチャ同士を組み合わせると、準備の部品を再利用できる。
---

## 概要

**テストフィクスチャ**は、テストの前後で必要な準備(初期データ、接続、一時ファイルなど)と後片付けを共通化する仕組み。各テストが同じ初期状態から独立して始まることで、実行順序に依存する不安定な失敗を防ぐ。[モック](/foundations/mocking-basics)が依存先の代役であるのに対し、フィクスチャは前提条件そのものの組み立てを担う。

## 仕組み

- テストが必要なフィクスチャを宣言すると、基盤が準備を実行して結果を引数で渡す
- テスト本体の終了後、成功・失敗にかかわらず後片付けが実行される
- フィクスチャ同士を組み合わせられ、小さな部品から大きな前提条件を組み立てられる
- 共有する範囲(テストごと、ファイルごと、全体で1回)を選べる。広いほど速いが干渉の危険が増える

## 具体例

DBを使うテストでは、フィクスチャがテスト用テーブルと初期データを作って接続を渡し、テスト後にデータを消して接続を閉じる。各テストは「初期データが入った状態」から始まるため、前のテストが残したデータで結果が変わる、という事故が起きない。

## よくある誤解

- フィクスチャはテストデータそのものではなく、準備と後片付けの手順を指す
- 共有範囲を広げれば常に良いわけではない。状態を共有すると、テスト同士が影響し合って[flakyテスト](/foundations/flaky-test-basics)の原因になる
- 準備を共通化しすぎると、テストが何を前提にしているか読み取りにくくなる。前提は名前で分かるようにする

## 実装例(コード)

pytestでは`@pytest.fixture`で宣言し、引数名で受け取る形が代表的。以下は準備→実行→後片付けの流れ自体を、標準ライブラリの`contextmanager`で表した最小例である。

```python
from contextlib import contextmanager

@contextmanager
def temp_data():
    data = {"users": ["alice"]}
    print("setup")
    try:
        yield data
    finally:
        data.clear()
        print("teardown")

with temp_data() as data:
    assert data["users"] == ["alice"]
    print("test ok")
# setup / test ok / teardown の順に出力される
```

## まとめ

フィクスチャは準備と後片付けを共通化し、各テストの独立性を守る仕組み。共有範囲と前提の分かりやすさのバランスが、安定したテストスイートの鍵になる。
