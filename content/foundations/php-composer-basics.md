---
name: Composerによる依存管理
category: プログラミング言語
subcategory: PHP
summary: PHPエコシステム標準のパッケージマネージャ。composer.jsonで依存ライブラリを宣言する。
operationSteps:
  - label: "composer.jsonに依存を宣言する"
    note: "使うライブラリと、版の範囲を書く"
  - label: "composer installで取得する"
    note: "ライブラリを、vendorフォルダへ取得する"
  - label: "composer.lockで版を固定する"
    note: "初回の解決時に正確な版を記録し、次回以降のinstallはlockを読んで同じ版を再現する"
  - label: "オートローダーを読み込む"
    note: "vendor/autoload.php を、require する"
  - label: "クラスを使う"
    note: "オートローダーがクラスを読み込み、useは名前を短く書くために使う"
visual:
  kind: sequence
  question: composer.jsonに書いた版の範囲は、どうやって全員の環境で同じ版になる?
  legend:
    - key: decl
      label: 宣言・記録
      tone: blue
      mark: 書
    - key: fetch
      label: 取得
      tone: amber
      mark: 取
    - key: use
      label: 利用
      tone: green
      mark: 使
  actors:
    - id: dev
      label: 開発者
    - id: composer
      label: Composer
    - id: vendor
      label: vendor/
    - id: app
      label: アプリ
  messages:
    - id: m1
      from: dev
      to: composer
      label: 'composer.json: guzzle ^7.0'
      note: 範囲で宣言
      key: decl
    - id: m2
      from: composer
      to: vendor
      label: composer install
      note: ライブラリを取得(lockがあればlockの版を再現)
      key: fetch
    - id: m3
      from: composer
      to: dev
      label: 初回はlockに正確な版を記録、次回はlockを読む
      key: decl
    - id: m4
      from: app
      to: vendor
      label: require vendor/autoload.php
      key: use
    - id: m5
      from: app
      to: app
      label: use GuzzleHttp\Client; new Client()
      key: use
  steps:
    - short: 宣言
      verdict: ○ composer.jsonには^7.0のような互換範囲を書く
      send:
        - m1
    - short: 取得
      verdict: ○ installでライブラリがvendorフォルダへ入る
      send:
        - m2
      state:
        vendor: fetch
    - short: 固定
      verdict: ○ 初回の解決時にlockへ正確な版が記録され、次回以降のinstallはlockを読んで同じ版を再現する
      send:
        - m3
      state:
        dev: decl
    - short: autoload
      verdict: ○ autoload.phpを1回requireすればクラスが自動で読まれる
      send:
        - m4
    - short: 使う
      verdict: ○ オートローダーがクラスを自動で読み込むのでrequireの手書きは不要。useは名前を短く書くための取り込み
      send:
        - m5
      state:
        app: use
  summary:
    title: 2つのファイルの役割
    columns:
      - composer.json
      - composer.lock
    rows:
      - label: 書くもの
        cells:
          - 版の範囲 ^7.0
          - 正確な版
      - label: 目的
        cells:
          - 依存の宣言
          - ○ 環境の再現
    note: アプリケーションではlockをコミットしないと人ごとに版がずれる
tips:
  - アプリケーションのプロジェクトではcomposer.lockをコミットし、環境差が出たらまずlockが同じか確かめるとよい。
  - クラスが見つからないときは、PSR-4の対応と名前空間の綴りが合っているか先に確かめるとよい。
  - プロジェクトで使う道具はglobalに入れず、そのプロジェクトへ入れて版を固定するとよい。
---

## 概要

Composerは、PHPプロジェクトの依存ライブラリを管理するデファクトスタンダードのツール。npmのpackage.jsonに相当する`composer.json`に依存関係を書き、`composer install`でインストールする。Laravel・Symfonyのような主要フレームワークも全てComposer経由で配布されている。

## 基礎文法

```bash
composer init                  # composer.jsonを対話的に作成
composer require guzzlehttp/guzzle  # ライブラリを追加してインストール
composer install                # composer.lockに基づいて依存関係を再現
composer update                 # 依存関係を最新バージョンに更新
```

```json
{
  "require": {
    "php": ">=8.1",
    "guzzlehttp/guzzle": "^7.0"
  }
}
```

- `composer.lock`: 実際にインストールされた正確なバージョンを記録するファイル。npmの`package-lock.json`と同じ役割

## つまずきやすい点

- `composer.json`のバージョン指定(`^7.0`等)は「互換性のある範囲での自動更新」を許すが、アプリケーションのプロジェクトで`composer.lock`をコミットしていないと、開発者ごとに微妙に異なるバージョンがインストールされ、環境差異によるバグの原因になる。ライブラリとして配布するプロジェクトでは、利用側で版が解決されるため通常lockはコミットしない
- Composerのオートローディング機能(`autoload`セクション)を正しく設定していないと、`require`文を大量に手書きする必要が生じる。PSR-4という命名規約に沿ったディレクトリ構成にすることで、クラス名からファイルパスを自動的に解決できる
- グローバルインストール(`composer global require`)とプロジェクトローカルへのインストールを混同すると、「あるプロジェクトでは動くのに別のプロジェクトでは動かない」という依存関係の混乱を招く

## 実装例(コード)

```json
{
  "autoload": {
    "psr-4": { "App\\": "src/" }
  }
}
```
