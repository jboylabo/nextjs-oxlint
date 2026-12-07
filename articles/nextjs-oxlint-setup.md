---
title: "Next.js に oxlint を導入する - 初期設定で詰まったポイントと解決策"
emoji: "⚡"
type: "tech" # tech: 技術記事 / idea: アイデア
topics: ["nextjs", "oxlint", "eslint", "typescript", "react"]
published: false
---

## はじめに

ESLint の 50〜100 倍速いと言われる Rust 製 Linter、[oxlint](https://oxc.rs/docs/guide/usage/linter) を Next.js プロジェクトに導入しました。この記事ではインストールから Next.js 向けの設定、詰まったポイントの解決までをまとめます。

**使用環境**

- Node.js / npm
- Next.js 16（App Router）
- TypeScript
- oxlint 1.96.x

## 最初に詰まったポイント

正直に言うと、公式 Quickstart 通りにやっても**すんなりいきませんでした**。詰まったのは主にこの3点です。

### 1. `oxlint --init` のデフォルト設定では React / Next.js 系のルールが有効にならない

`npx oxlint --init` で生成される `.oxlintrc.json` には `typescript` / `unicorn` / `oxc` のプラグインしか含まれていません。React や Next.js のルール（`react`、`jsx-a11y`、`nextjs` プラグイン）は**自分で明示的に有効化する必要があります**。これに気づかず「React のルールが効いてない...?」となりました。

### 2. プラグインを有効化すると、今度は Next.js では誤検知になるルールが大量に出る

`react` プラグインを有効にしたところ、create-next-app したばかりの素のコードに大量の warning が出ました。

```
warning react(react-in-jsx-scope): `React` must be in scope when using JSX.
```

これは **`react/react-in-jsx-scope`** というルールで、「JSX を使うファイルでは `import React` が必要」というものです。しかし Next.js（React 17+ の自動 JSX ランタイム）では `import React` は**不要**なので、このルールは完全に誤検知です。

同様に、`import/no-unassigned-import` も誤検知しました。

```
warning import(no-unassigned-import): Imported module should be assigned
```

これは `import "./globals.css"` のような**副作用 import**に対する警告ですが、CSS の副作用 import は Next.js では普通のイディオムです。

つまり「ルールを有効化する → 誤検知を個別に off にする」という2段階の調整が必要で、ここが一番ハマりどころでした。

### 3. VS Code で「Unable to load schema」警告が出る

`oxlint --init` が生成する `$schema` は以下のように node_modules への相対パスです。

```json
"$schema": "./node_modules/oxlint/configuration_schema.json"
```

エディタで普通に開いている分には動くのですが、VS Code で git diff 表示などをすると URI が `git:/...` スキームになり、相対パスが解決できずに警告が出ました。

```
Unable to load schema from 'git:/.../node_modules/oxlint/configuration_schema.json'
```

これは `$schema` を HTTPS の URL に変えることで解決しました。詳しくは後述します。

---

## 導入手順

### 1. インストール

```bash
npm install -D oxlint
```

### 2. 設定ファイルの生成

```bash
npx oxlint --init
```

プロジェクトルートに `.oxlintrc.json` が生成されます。生成直後はこんな内容です。

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": [
    "typescript",
    "unicorn",
    "oxc"
  ],
  "categories": {
    "correctness": "error"
  },
  "rules": {},
  "env": {
    "builtin": true
  }
}
```

前述の通り、このままでは React / Next.js 系のルールが効かないのでカスタマイズしていきます。

### 3. Next.js 向けにカスタマイズ

最終的な `.oxlintrc.json` は以下のようになりました。

```json
{
  "$schema": "https://raw.githubusercontent.com/oxc-project/oxc/main/npm/oxlint/configuration_schema.json",
  "plugins": [
    "typescript",
    "unicorn",
    "oxc",
    "react",
    "jsx-a11y",
    "nextjs",
    "import",
    "promise"
  ],
  "categories": {
    "correctness": "error",
    "suspicious": "warn"
  },
  "rules": {
    "react/react-in-jsx-scope": "off",
    "import/no-unassigned-import": "off",
    "no-restricted-imports": [
      "error",
      {
        "paths": [
          {
            "name": "react",
            "importNames": ["useEffect"],
            "message": "useEffect は最終手段です。本当に必要な場合は理由コメントと共に `// oxlint-disable-next-line no-restricted-imports` を付けてください。"
          }
        ]
      }
    ],
    "no-var": "error",
    "prefer-const": "error",
    "eqeqeq": "error",
    "no-console": "warn",
    "typescript/no-explicit-any": "warn"
  },
  "env": {
    "builtin": true,
    "browser": true,
    "node": true
  },
  "ignorePatterns": [
    ".next/**",
    "out/**",
    "node_modules/**",
    "next-env.d.ts"
  ]
}
```

それぞれ解説します。

#### plugins

```json
"plugins": [
  "typescript",  // TypeScript 固有のルール
  "unicorn",     // モダンなイディオムを強制する eslint-plugin-unicorn 系
  "oxc",         // oxlint 独自ルール
  "react",       // React 向けルール
  "jsx-a11y",    // JSX のアクセシビリティ
  "nextjs",      // Next.js 固有の問題（next/image の使用推奨など）
  "import",      // import/export の問題
  "promise"      // Promise の使い方の問題
]
```

Next.js プロジェクトならこのセットで十分だと思います。

#### categories

oxlint ではルールがカテゴリ分けされていて、まとめて重要度を指定できます。

```json
"categories": {
  "correctness": "error",  // 明確に誤り・無用なコード → error
  "suspicious": "warn"     // 誤りの可能性が高いコード → warn
}
```

デフォルトでは `correctness` だけが有効です。`suspicious` を warn で足すと少しだけ厳しくなります。`style` や `pedantic` をまとめて有効にするとうるさすぎたので、必要なものだけ `rules` で個別に有効化する方針にしました。

#### Next.js では誤検知になるルールを off

```json
"react/react-in-jsx-scope": "off",   // 自動 JSX ランタイムなので import React は不要
"import/no-unassigned-import": "off" // import "./globals.css" は正しいイディオム
```

これが今回の最大のポイントです。

#### $schema の警告対策

冒頭で書いた VS Code の警告対策として、`$schema` を HTTPS の URL にしています。

```json
"$schema": "https://raw.githubusercontent.com/oxc-project/oxc/main/npm/oxlint/configuration_schema.json"
```

`$schema` はエディタの補完・検証用のメタ情報なので oxlint 本体の動作には影響しません。URL 指定にしておくと git diff 表示などどのコンテキストでも正しく解決されます。

#### ignorePatterns

```json
"ignorePatterns": [
  ".next/**",      // ビルド成果物
  "out/**",        // 静的エクスポート成果物
  "node_modules/**",
  "next-env.d.ts"  // Next.js の自動生成ファイル
]
```

`next-env.d.ts` を入れ忘れると自動生成ファイルに警告が出ることがあるので注意です。

### 4. npm scripts の登録

`package.json` に追加します。

```json
{
  "scripts": {
    "lint": "oxlint",
    "lint:fix": "oxlint --fix"
  }
}
```

## 追加したルールの解説

### useEffect を原則禁止にする

React の公式ドキュメントに [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect) がある通り、`useEffect` は本来不要な場面で使われがちです。レンダリング中に計算できる値や、イベントハンドラで済む副作用に useEffect を使うと、バグや不要な再レンダリングの温床になります。

そこで `no-restricted-imports` を使って、react からの `useEffect` の import 自体を error にしています。

```json
"no-restricted-imports": [
  "error",
  {
    "paths": [
      {
        "name": "react",
        "importNames": ["useEffect"],
        "message": "useEffect は最終手段です。本当に必要な場合は理由コメントと共に `// oxlint-disable-next-line no-restricted-imports` を付けてください。"
      }
    ]
  }
]
```

実際に `useEffect` を import するとこうなります。

```
error eslint(no-restricted-imports): 'useEffect' import from 'react' is restricted.
```

もちろん外部システムとの同期など、本当に useEffect が必要な場面はあります。その場合は disable コメントで明示的に回避できます。

```tsx
// oxlint-disable-next-line no-restricted-imports -- 理由: ブラウザAPIとの同期のため
import { useEffect } from "react";
```

「原則禁止、正当な理由があれば理由コメント付きで許可」という運用ができます。カスタムメッセージに回避方法を書いておくと、引っかかった人が迷わないのがポイントです。

### var 禁止、const/let のみ

```json
"no-var": "error",
"prefer-const": "error"
```

`var` を禁止し、再代入しない変数は `const` を強制します。2026 年現在 `var` を書く機会はほぼありませんが、チームの統一ルールとして入れておくと安心です。ちなみに両方とも `oxlint --fix` で自動修正できます。

### その他の定番ルール

```json
"eqeqeq": "error",                 // == / != を禁止し === / !== を強制
"no-console": "warn",              // console.log の残し忘れを検出
"typescript/no-explicit-any": "warn" // any の使用を警告（unknown を推奨）
```

`no-console` と `no-explicit-any` は warn に留めています。開発中のデバッグを妨げず、かつ放置すれば目に入る、というバランスです。CI で厳格にしたい場合は後述の `--deny-warnings` を使います。

## 動作確認

```bash
npm run lint
```

問題なければ exit 0 で終了します。試しに違反コードを入れてみると、ちゃんと検出されます。

```
src/app/page.tsx:1:1: error eslint(no-var): Unexpected var, use let or const instead.
src/app/page.tsx:3:7: error eslint(eqeqeq): Expected === and instead saw ==
```

自動修正はこちらです。

```bash
npm run lint:fix
```

`no-var` や `prefer-const` などは自動で修正してくれます。

## CI で使う場合

warning も失敗扱いにしたい場合は `--deny-warnings` を付けます。

```bash
npx oxlint --deny-warnings
```

GitHub Actions 用の出力フォーマットもあります。

```bash
npx oxlint --format github
```

## おわりに

oxlint 自体は本当に高速で、一度設定さえ通せば体験は快適です。ただ Next.js プロジェクトでは

1. `--init` では React / Next.js 系プラグインが有効にならない
2. 有効化すると `react-in-jsx-scope` などの誤検知が出るので個別に off にする
3. `$schema` は HTTPS の URL に変えておくとエディタ警告を避けられる

という3点を押さえておくとスムーズだと思います。同じようにハマった方の参考になれば幸いです。

## 参考リンク

- [oxlint Quickstart](https://oxc.rs/docs/guide/usage/linter/quickstart)
- [oxlint 設定ファイルリファレンス](https://oxc.rs/docs/guide/usage/linter/config-file-reference)
- [You Might Not Need an Effect - React 公式](https://react.dev/learn/you-might-not-need-an-effect)
