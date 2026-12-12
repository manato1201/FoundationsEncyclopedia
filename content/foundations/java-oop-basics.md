---
name: Javaにおけるクラスとインターフェース
category: プログラミング言語
subcategory: Java
summary: クラスによる実装の継承と、インターフェースによる契約の分離。Javaのオブジェクト指向設計の基本単位。
operationSteps:
  - label: "クラスで設計図を作る"
    note: "フィールドとメソッドを持つ、クラスを定義する"
  - label: "newでインスタンスを作る"
    note: "クラスから、オブジェクトを作る"
  - label: "継承で機能を引き継ぐ"
    note: "extends で、親クラスの機能を引き継ぐ(親は1つだけ)"
  - label: "インターフェースで契約を決める"
    note: "implements で、必要なメソッドを実装する(複数可)"
  - label: "多態性で同じ呼び出しをする"
    note: "親やインターフェースの型で受けて、実際の型の動きをさせる"
visual:
  kind: graph
  directed: true
  question: Bossは、Damageableとして扱える?
  legend:
    - key: iface
      label: インターフェース(契約)
      tone: cyan
      mark: 契
    - key: cls
      label: クラス(状態と実装)
      tone: blue
      mark: 類
    - key: inst
      label: インスタンス
      tone: green
      mark: 実
    - key: link
      label: 継承・実装
      tone: gray
      mark: —
  nodes:
    - id: dmg
      label: Damageable
      x: 50
      'y': 0
      hidden: true
    - id: enemy
      label: Enemy
      x: 30
      'y': 40
      hidden: true
    - id: boss
      label: Boss
      x: 70
      'y': 40
      hidden: true
    - id: e1
      label: 敵1 hp100
      x: 20
      'y': 85
      hidden: true
    - id: b1
      label: ボス hp100
      x: 70
      'y': 85
      hidden: true
  edges:
    - from: enemy
      to: dmg
      hidden: true
    - from: boss
      to: enemy
      hidden: true
    - from: e1
      to: enemy
      hidden: true
    - from: b1
      to: boss
      hidden: true
  steps:
    - short: 設計図
      nodes:
        enemy: cls
      focus:
        - enemy
      verdict: EnemyクラスがhpというフィールドとtakeDamageメソッドを持つ
    - short: new
      nodes:
        e1: inst
      edges:
        e1>enemy: link
      focus:
        - e1
      verdict: new Enemy()でhp100のインスタンスが作られる
    - short: 継承
      nodes:
        boss: cls
      edges:
        boss>enemy: link
      focus:
        - boss
      verdict: BossはEnemyをextendsし機能を引き継ぐ。親クラスは1つだけ
    - short: 契約
      nodes:
        dmg: iface
      edges:
        enemy>dmg: link
      focus:
        - dmg
      verdict: EnemyはDamageableをimplementsする。インターフェースは複数実装できる
    - short: 多態性
      nodes:
        b1: inst
      edges:
        b1>boss: link
      focus:
        - b1
        - dmg
      verdict: ○ BossもDamageable型で受けてtakeDamageを呼べる。動きは継承したEnemyの実装(上書きすればBoss側)
  summary: クラスは状態と実装、インターフェースは契約。継承は1つ、実装は複数で、多態性で同じ呼び出しができる。
tips:
  - 共通処理を複数箇所で使いたいときは、多重継承の代わりに委譲やデフォルトメソッドを検討する
  - 状態を持たせたいかどうかで、抽象クラスとインターフェースのどちらにするか決めるとよい
  - オーバーライドには@Overrideを付け、メソッド名のタイプミスをコンパイル時に見つける
---

## 概要

Javaは単一継承(`extends`できるクラスは1つだけ)のオブジェクト指向言語で、複数の型に共通の振る舞いを持たせたい場合はインターフェース(`implements`、複数実装可能)を使う。クラスは「状態(フィールド)と実装(メソッド)」を持ち、インターフェースは「契約(メソッドのシグネチャ)」を定義する。

## 基礎文法

```java
interface Damageable {
    void takeDamage(int amount);
}

class Enemy implements Damageable {
    private int hp = 100;

    @Override
    public void takeDamage(int amount) {
        hp -= amount;
    }
}

class Boss extends Enemy { // Enemyを継承し、機能を拡張する
    // ...
}
```

## つまずきやすい点

- Javaは多重継承(複数のクラスを同時に`extends`すること)を許さない。共通ロジックを複数箇所で使いたい場合は、継承ではなくインターフェースのデフォルトメソッドやコンポジション(委譲)で解決するのが定石
- `interface`のデフォルトメソッド(Java 8以降)は実装を持てるため、抽象クラスとの違いが分かりにくくなることがある。フィールド(状態)を持てるかどうかが大きな違い(インターフェースは`static final`の定数しか持てない)
- `@Override`アノテーションを付け忘れると、メソッド名のタイプミス(親のメソッドをオーバーライドしたつもりが、実は新しいメソッドとして定義されている)に気づけないことがある。付けておくとコンパイラがチェックしてくれる

## 実装例(コード)

```java
abstract class Shape {
    abstract double area(); // 実装は持たず、サブクラスに強制する

    void printArea() { // 共通の実装は抽象クラス側に持てる
        System.out.println("面積: " + area());
    }
}
```
