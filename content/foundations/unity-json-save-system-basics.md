---
name: "JSONによるセーブデータの基礎(Unity)"
category: ツール別
subcategory: "Unity"
summary: "セーブするデータを、クラスにまとめて、JSONとしてファイルへ保存する。"
operationSteps:
  - label: "保存するデータをクラスにまとめる"
    note: "セーブしたい値を、[Serializable]なクラスにまとめる"
  - label: "JSONの文字列に変換する"
    note: "JsonUtility.ToJsonで、クラスをJSONの文字列にする"
  - label: "保存先のパスを決める"
    note: "Application.persistentDataPathの下に、ファイルとして保存する"
  - label: "ファイルから読み込む"
    note: "JsonUtility.FromJsonで、JSONを、クラスへ戻す"
  - label: "ファイルがない場合に備える"
    note: "初回起動などで、ファイルがないときの、初期値を用意する"
visual:
  kind: trace
  language: csharp
  question: レベル3・HP42.5のセーブは、ファイルにどう書かれてどう戻る?
  code: |-
    [System.Serializable]
    public class SaveData {
      public int level;
      public float hp;
    }
    var data = new SaveData {
      level = 3, hp = 42.5f };
    string json =
      JsonUtility.ToJson(data);
    // persistentDataPath/save.json
    File.WriteAllText(path, json);
    SaveData loaded;
    if (File.Exists(path)) {
      string text =
        File.ReadAllText(path);
      loaded = JsonUtility
        .FromJson<SaveData>(text);
    } else {
      loaded = new SaveData {
        level = 1, hp = 100f };
    }
  vars:
    - id: data
      label: data
    - id: json
      label: json
    - id: loaded
      label: loaded
  panes:
    - vars
    - output
  steps:
    - short: クラスにまとめる
      line: 6
      set:
        data: SaveData { level=3, hp=42.5 }
      verdict: 保存したい値を[Serializable]なクラスにまとめる
    - short: JSONへ変換
      line: 8
      set:
        json: '{"level":3,"hp":42.5}'
      verdict: JsonUtility.ToJsonで、フィールド名と値の文字列になる
    - short: パスを決める
      line: 11
      output: save.json に {"level":3,"hp":42.5} を保存
      verdict: 保存先はpersistentDataPathの下。OSごとに用意された書き込み可能な場所
    - short: 読み込む
      line: 16
      set:
        loaded: SaveData { level=3, hp=42.5 }
      verdict: ○ FromJsonで同じ値のクラスに戻る。往復でレベル3・HP42.5が保たれる
    - short: 無い場合に備える
      line: 19
      set:
        loaded: 初期値 { level=1, hp=100 }
      verdict: △ 初回起動でファイルがなければ、存在確認で分岐して初期値を使う
  summary: クラス⇄JSON文字列⇄ファイルの往復。形を変えると古いデータの値が欠けたり読めなくなったりするので、版の番号を持たせる。
tips:
  - セーブデータにバージョン番号を持たせると、形を変えたときに古いデータを判別できる
  - DictionaryなどJsonUtilityで扱えない型は、リストに置き換えるなど形を変えて確かめる
  - ファイルが無い・壊れている場合の初期値を用意し、初回起動で落ちないか確かめる
---

## 概要

セーブデータが複雑になったら、**クラスにまとめて、JSONでファイルに保存**する方法が使われる。`JsonUtility` で、クラスとJSONを、相互に変換できる。保存先は、OSごとに用意された**persistentDataPath**を使う。

## 基礎文法

| 要素 | 役割 |
| --- | --- |
| [Serializable] | JSONへ変換できるクラスの印 |
| JsonUtility | クラスとJSONの変換 |
| persistentDataPath | データを保存するための、書き込み可能な場所 |

## つまずきやすい点

- `JsonUtility` は、辞書(Dictionary)などの一部の型を、そのままでは扱えない
- セーブデータの形を変えると、古いデータの値が欠けたり読めなくなったりする。バージョンの番号を持たせる
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```csharp
using System.IO;
using UnityEngine;

[System.Serializable]
public class SaveData { public int level; public float hp; }

public static class SaveSystem
{
    static string Path_ => Path.Combine(Application.persistentDataPath, "save.json");

    public static void Save(SaveData data) => File.WriteAllText(Path_, JsonUtility.ToJson(data));
    public static SaveData Load() => JsonUtility.FromJson<SaveData>(File.ReadAllText(Path_));
}
```
