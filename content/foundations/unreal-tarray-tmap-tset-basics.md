---
name: TArray・TMap・TSetの基礎
category: ツール別
subcategory: UnrealEngine
summary: Unrealの標準コンテナ3種。順序のある一覧はTArray、キーで引く対応表はTMap、重複なし集合はTSet。
operationSteps:
  - label: "持ち方で型を選ぶ"
    note: "順番が大事ならTArray、名前で引くならTMap、重複を防ぐならTSet"
  - label: "TArrayに順番に詰める"
    note: "Addで末尾へ追加し、インデックスで取り出す"
  - label: "TMapでキーから引く"
    note: "Findで値を探し、無ければnullptrが返ることを確かめる"
  - label: "TSetで重複を防ぐ"
    note: "同じ要素を入れても1つだけ残り、Containsで有無を調べる"
  - label: "走査中の削除に注意する"
    note: "ループ中に要素を消すと順序やインデックスがずれる"
visual:
  kind: grid
  question: "敵の一覧・アイテム名から個数・訪問済みの部屋は、どの型で持つ?"
  legend:
    - { key: ordered, label: "順序あり", tone: blue, mark: "順" }
    - { key: keyvalue, label: "キー→値", tone: violet, mark: "対" }
    - { key: unique, label: "重複なし", tone: green, mark: "無" }
    - { key: remove, label: "削除", tone: pink, mark: "消" }
  rows: ["TArray", "TMap", "TSet"]
  cols: ["要素1", "要素2", "要素3", "削除"]
  rowLabel: 型
  colLabel: 中身の例
  steps:
    - short: "型を選ぶ"
      cells: { "0,0": ordered, "1,0": keyvalue, "2,0": unique }
      values: { "0,0": "[0] 敵A", "1,0": "薬草→3", "2,0": "部屋A" }
      focus: ["0,0", "1,0", "2,0"]
      verdict: "順番・対応・重複なしのどれが大事かで型が決まる"
    - short: "TArray"
      cells: { "0,1": ordered, "0,2": ordered }
      values: { "0,1": "[1] 敵B", "0,2": "[2] 敵C" }
      focus: ["0,0", "0,1", "0,2"]
      verdict: "Addで末尾へ増え、[0]、[1]、[2]の順に取り出せる"
    - short: "TMap"
      cells: { "1,1": keyvalue, "1,2": keyvalue }
      values: { "1,1": "鍵→1", "1,2": "盾→2" }
      focus: ["1,0", "1,1", "1,2"]
      verdict: "Find(キー)で値を直接引ける。無ければnullptr"
    - short: "TSet"
      cells: { "2,1": unique, "2,2": unique }
      values: { "2,1": "部屋B", "2,2": "部屋Aは1つだけ" }
      focus: ["2,0", "2,2"]
      verdict: "同じ部屋を2回入れても1つだけ。Containsで有無が分かる"
    - short: "削除に注意"
      cells: { "0,3": remove, "1,3": remove, "2,3": remove }
      values: { "0,3": "RemoveAt", "1,3": "Remove(鍵)", "2,3": "Remove(部屋)" }
      focus: ["0,3", "1,3", "2,3"]
      verdict: "○ 走査中に消すと要素がずれる。消す対象を集めてから消す"
  summary: "順序はTArray、対応はTMap、重複なしはTSet。探し方から逆算して選ぶ。"
tips:
  - TMapのFind結果はnullptrのことがあるため、使う前に必ず確かめる
  - ループ中に要素を消すなら、後ろから消すか消す対象を集めてから消す
  - TMapとTSetの走査順に依存した処理を書かないよう確かめる
---

## 概要

UnrealのC++では、標準ライブラリの`std::vector`などではなく、エンジン組み込みの**TArray・TMap・TSet**を使うのが基本。Blueprintの配列・マップ・セット変数も、内部ではこれらに対応する。

## 基礎文法

| 型 | 持ち方 | 主な操作 |
| --- | --- | --- |
| `TArray<T>` | 順序のある一覧 | `Add`、`RemoveAt`、`Num`、`[i]` |
| `TMap<K, V>` | キーと値の対応表 | `Add`、`Find`、`Remove`、`Contains` |
| `TSet<T>` | 重複のない集合 | `Add`、`Contains`、`Remove` |

```cpp
TArray<AActor*> Enemies;
Enemies.Add(SpawnedEnemy);

TMap<FName, int32> ItemCounts;
ItemCounts.Add(TEXT("Potion"), 3);
if (int32* Count = ItemCounts.Find(TEXT("Potion")))
{
    // *Count が個数。見つからなければFindはnullptr
}

TSet<FName> VisitedRooms;
VisitedRooms.Add(TEXT("RoomA"));
bool bSeen = VisitedRooms.Contains(TEXT("RoomA")); // true
```

## つまずきやすい点

- TMapの`Find`は値そのものではなく**ポインタ**を返し、キーが無ければ`nullptr`。確かめずに使うとクラッシュする
- TMapとTSetは走査順が保証されない。「入れた順に出てくる」前提の処理は書かない
- よくある誤解は「TArrayのRemoveAtはその場所が空になる」こと。実際は後ろの要素が詰まり、インデックスがずれる
- ループ中に要素を削除すると、次に読む要素を飛ばしたり範囲外になったりする。削除対象を別に集めてから消すか、後ろから走査する

## 実装例(コード)

```cpp
// 条件に合う敵だけを後からまとめて消す
TArray<AActor*> ToRemove;
for (AActor* Enemy : Enemies)
{
    if (!IsValid(Enemy)) // 例: 破棄されて無効になった敵
    {
        ToRemove.Add(Enemy);
    }
}
for (AActor* Enemy : ToRemove)
{
    Enemies.Remove(Enemy);
}
```

## まとめ

順序が大事ならTArray、キーで引きたいならTMap、重複を防ぎたいならTSet。「どう探すか」から型を選ぶと、走査や重複チェックの手間が減る。
