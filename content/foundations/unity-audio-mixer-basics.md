---
name: Audio Mixerの基礎(Unity)
category: ツール別
subcategory: Unity
summary: 音をグループ(BGM・効果音など)に分けて、音量やエフェクトをまとめて調整する。
operationSteps:
  - label: Audio Mixerを作る
    note: ミキサーのアセットを作って、音の流れ(グループ)を組む
  - label: グループを作る
    note: BGM・効果音・声などのグループを作って、音を種類ごとに分ける
  - label: AudioSourceをグループにつなぐ
    note: 音を鳴らすAudioSourceの出力先を、対応するグループに設定する
  - label: 音量やエフェクトを調整する
    note: グループごとに、音量・エフェクトを調整する
  - label: パラメーターを公開して、スクリプトから操作する
    note: 音量などの値を公開しておくと、設定画面のスライダーなどから操作できる
visual:
  kind: nodes
  question: 設定画面のスライダー0.5は、BGMの音量をどう変える?
  legend:
    - key: done
      label: 音が流れる経路
      tone: green
      mark: ✓
  nodes:
    - id: bgmSrc
      label: BGMのAudioSource
      col: 0
      tag: SOURCE
      tone: cyan
      outputs:
        - 音
    - id: seSrc
      label: 効果音のAudioSource
      col: 0
      tag: SOURCE
      tone: cyan
      outputs:
        - 音
    - id: bgmGrp
      label: BGMグループ
      col: 1
      tag: GROUP
      tone: blue
      inputs:
        - 音
      outputs:
        - 音
    - id: seGrp
      label: 効果音グループ
      col: 1
      tag: GROUP
      tone: violet
      inputs:
        - 音
      outputs:
        - 音
    - id: master
      label: Master
      col: 2
      tag: OUTPUT
      tone: pink
      inputs:
        - 音
  edges:
    - id: e1
      from: bgmSrc.音
      to: bgmGrp.音
    - id: e2
      from: seSrc.音
      to: seGrp.音
    - id: e3
      from: bgmGrp.音
      to: master.音
    - id: e4
      from: seGrp.音
      to: master.音
  steps:
    - short: ミキサーを作る
      show:
        - master
      verdict: Audio Mixerを作る。出口はMasterグループ
    - short: グループを作る
      show:
        - bgmGrp
        - seGrp
      connect:
        - e3
        - e4
      verdict: BGMと効果音のグループを作り、Masterへ流す
    - short: Sourceを繋ぐ
      show:
        - bgmSrc
        - seSrc
      connect:
        - e1
        - e2
      flow:
        - e1
        - e2
        - e3
        - e4
      verdict: 各AudioSourceの出力先を対応するグループにする。繋がないと調整が反映されない
    - short: 音量を調整
      values:
        bgmGrp.音: '-6dB'
        seGrp.音: 0dB
      focus:
        - bgmGrp
      verdict: BGMだけ-6dBに下げても、効果音は0dBのまま。種類ごとに調整できる
    - short: 公開して操作
      values:
        bgmGrp.音: '-6.02dB'
      state:
        bgmSrc: done
        bgmGrp: done
        master: done
      focus:
        - bgmGrp
      verdict: ○ BgmVolumeを公開し、スライダー0.5をlog10(0.5)×20=-6.02dBに変換して渡す
  summary: 音はAudioSource→グループ→Masterの順に流れる。音量はdBで扱い、0〜1のスライダー値は対数で変換する。
tips:
  - ミキサーの調整が効かないときは、AudioSourceの出力先グループが設定されているか確かめる
  - スライダーの0〜1をそのまま渡さず、0付近は下限値で止めてからlog10でdBへ変換してSetFloatするとよい
  - 公開パラメーターは、ミキサー側で登録した名前とコード側の文字列が一致するか確かめる
---

## 概要

Audio Mixerは、Unityで音を**グループごとにまとめて管理**する仕組み。BGMと効果音の音量を別々に調整する、設定画面で音量を変える、といったことができる。

## 基礎文法

| 要素              | 役割                                       |
| ----------------- | ------------------------------------------ |
| Audio Mixer       | 音のグループとエフェクトを管理するアセット |
| グループ          | BGM・効果音など、音の種類ごとのまとまり    |
| Exposed Parameter | スクリプトから操作できるように公開した値   |

## つまずきやすい点

- AudioSourceの出力先をグループに設定しないと、ミキサーの調整が反映されない
- 音量はデシベル(dB)で扱う。スライダーの値(0〜1)をそのまま渡さず、対数に変換する
- 公開した値は、ミキサー側でパラメーターとして登録してから、スクリプトで操作する

## 実装例(コード)

```csharp
using UnityEngine;
using UnityEngine.Audio;

public class VolumeSetting : MonoBehaviour
{
    [SerializeField] private AudioMixer mixer;

    public void SetBgmVolume(float value01)
    {
        float db = Mathf.Log10(Mathf.Max(value01, 0.0001f)) * 20f;  // 0〜1をdBへ変換する
        mixer.SetFloat("BgmVolume", db);  // 公開したパラメーター名
    }
}
```
