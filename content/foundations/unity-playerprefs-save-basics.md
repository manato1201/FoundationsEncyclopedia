---
name: "PlayerPrefsによる簡易セーブの基礎(Unity)"
category: ツール別
subcategory: "Unity"
summary: "設定や小さなデータを、キーと値で保存する。小さなデータ向けの簡易な方法。"
operationSteps:
  - label: "保存したい値を決める"
    note: "音量・最高得点など、小さな設定やデータを決める"
  - label: "キーを決めて値を保存する"
    note: "SetInt・SetFloat・SetStringで、キーと値を保存する"
  - label: "Saveで確定する"
    note: "PlayerPrefs.Saveで、確実に書き込む"
  - label: "次回の起動時に読み込む"
    note: "GetInt・GetFloatなどで、キーから値を読む。なければ、既定の値を使う"
  - label: "大きなデータは別の方法にする"
    note: "多くのデータや複雑な構造は、ファイルへ保存する方法を使う"
visual:
  code: |-
    void Save(float volume)
    {
        PlayerPrefs.SetFloat("Volume", volume);
        PlayerPrefs.Save();
    }
    float Load()
    {
        return PlayerPrefs.GetFloat("Volume", 1.0f);
    }
  kind: trace
  language: csharp
  question: 音量を保存して次回起動で読み戻すと、値はどう受け渡される?
  steps:
    - line: 1
      set:
        volume: '0.8'
      short: 値を決める
      verdict: 保存するのは音量0.8のような小さな設定値
    - line: 3
      set:
        stored: 0.8 (未確定)
      short: キーで保存
      verdict: SetFloat でキー "Volume" に0.8を入れる
    - line: 4
      set:
        stored: 0.8 (確定)
      short: Saveで確定
      verdict: ○ Save を呼んで確実に書き込む。ここまでで次回起動に残る
    - line: 8
      set:
        loaded: '0.8'
      short: 次回読み込み
      verdict: GetFloat("Volume", 1.0f) は保存済みの0.8を返し、既定値1.0は使われない
    - set:
        volume: null
      short: 大きなデータ
      verdict: △ 大量・複雑なデータはファイルへ。改ざんされて困る値は、平文ファイルでも不十分で、暗号化・署名やサーバー側管理が別途必要
  summary: キーと値の小さな保存は PlayerPrefs、大きなデータはファイル。暗号化はされない。
  vars:
    - id: volume
      label: volume
    - id: stored
      label: 保存済み Volume
    - id: loaded
      label: 読み込んだ値
tips:
  - 保存後は Save を呼ぶ習慣にし、強制終了しても値が残るか確かめるとよい
  - 読み込みには既定値を渡し、初回起動でキーが無い場合の表示を確かめる
  - スコアなど改ざんされて困る値は、暗号化されない PlayerPrefs に置かない
---

## 概要

**PlayerPrefs**は、設定やスコアなどの**小さなデータ**を、キーと値で保存する、簡単な仕組み。音量や、最高得点の保存に向く。大量のデータや、複雑なデータの保存には、向かない。

## 基礎文法

| 操作 | メソッド |
| --- | --- |
| 保存 | SetInt / SetFloat / SetString |
| 読み込み | GetInt / GetFloat / GetString |
| 確定 | Save |

## つまずきやすい点

- 保存した値は、暗号化されない。改ざんされて困るデータや、機密のデータには使わない
- 保存の場所は、OSごとに違う。ユーザーが直接編集できる場合もある
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```csharp
using UnityEngine;

public class VolumeSetting : MonoBehaviour
{
    public void Save(float volume)
    {
        PlayerPrefs.SetFloat("Volume", volume);
        PlayerPrefs.Save();
    }

    public float Load() => PlayerPrefs.GetFloat("Volume", 1.0f);  // なければ1.0
}
```
