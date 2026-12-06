# oxlint セットアップガイド

このプロジェクトでは高速な Rust 製 Linter である [oxlint](https://oxc.rs/docs/guide/usage/linter) を使用しています。

## 前提

- Node.js がインストールされていること
- 依存関係がインストール済みであること（`npm install`）

## 初期設定の手順

### 1. インストール

```bash
npm install -D oxlint
```

### 2. 設定ファイルの生成

```bash
npx oxlint --init
```

プロジェクトルートに `.oxlintrc.json` が生成されます。

### 3. Next.js 向けにカスタマイズ

このプロジェクトの `.oxlintrc.json` は以下のように設定しています。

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

#### 設定のポイント

| 項目 | 説明 |
|------|------|
| `plugins` | `react` / `jsx-a11y` / `nextjs` / `import` / `promise` を有効化。Next.js プロジェクトに必要なルール群 |
| `categories` | `correctness`（明確に誤り・無用なコード）を error、`suspicious`（誤りの可能性が高いコード）を warn に設定 |
| `rules` | 後述の Next.js で誤検知になるルールを個別に無効化 |
| `env` | ブラウザ・Node.js のグローバル変数を許可 |
| `ignorePatterns` | ビルド成果物（`.next`, `out`）や自動生成ファイル（`next-env.d.ts`）を除外 |

#### プロジェクト固有の追加ルール

| ルール | 重要度 | 目的 |
|--------|--------|------|
| `no-restricted-imports`（`useEffect`） | error | `useEffect` の安易な使用を防ぐ。レンダリング中に計算できる値やイベントハンドラで処理できる副作用に useEffect を使わないための制約（参考: [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect)） |
| `no-var` | error | `var` を禁止し `const` / `let` のみ使用 |
| `prefer-const` | error | 再代入しない変数は `const` にする |
| `eqeqeq` | error | `==` / `!=` を禁止し `===` / `!==` を強制 |
| `no-console` | warn | `console.log` などの残し忘れを検出 |
| `typescript/no-explicit-any` | warn | `any` の使用を警告。`unknown` など安全な型を推奨 |

##### useEffect が本当に必要な場合

`no-restricted-imports` により `useEffect` の import は error になりますが、正当な理由がある場合（外部システムとの同期など）は disable コメントで明示的に許可できます。理由を必ずコメントに書いてください。

```tsx
// oxlint-disable-next-line no-restricted-imports -- 理由: ブラウザのスクロール位置と同期するため
import { useEffect } from "react";
```

#### Next.js では無効化すべきルール

デフォルト設定のままプラグインを有効化すると、Next.js では誤検知になるルールがあります。

- **`react/react-in-jsx-scope`**: Next.js は自動 JSX ランタイムを使うため `import React` は不要。このルールは off にします。
- **`import/no-unassigned-import`**: `import "./globals.css"` のような副作用 import は Next.js では正しいイディオム。このルールは off にします。

#### `$schema` について

`oxlint --init` が生成するデフォルトは `./node_modules/oxlint/configuration_schema.json` への相対パスですが、VS Code で git diff 表示などをした際に `git:` スキーム配下で解決できず「Unable to load schema」という警告が出ることがあります。HTTPS の URL を指定することでこの警告を回避できます。

```json
"$schema": "https://raw.githubusercontent.com/oxc-project/oxc/main/npm/oxlint/configuration_schema.json"
```

なお `$schema` はエディタの補完・検証用であり、oxlint 本体の動作には影響しません。

### 4. npm scripts の登録

`package.json` に以下を追加済みです。

```json
{
  "scripts": {
    "lint": "oxlint",
    "lint:fix": "oxlint --fix"
  }
}
```

## 使い方

```bash
# チェック
npm run lint

# 自動修正可能な問題を修正
npm run lint:fix
```

## よく使うオプション

```bash
# warning もエラー扱いにする（CI 向け）
npx oxlint --deny-warnings

# 特定のカテゴリを有効化して実行
npx oxlint -D correctness -D suspicious

# 結果を JSON で出力
npx oxlint --format json

# どのファイルが lint 対象か確認
npx oxlint --debug files
```

## ルールのカスタマイズ

個別ルールは `.oxlintrc.json` の `rules` で上書きできます。

```json
{
  "rules": {
    "no-console": "warn",
    "eqeqeq": "error"
  }
}
```

ルール一覧は `npx oxlint --rules` または[公式ドキュメント](https://oxc.rs/docs/guide/usage/linter/rules)で確認できます。

## 参考リンク

- [oxlint Quickstart](https://oxc.rs/docs/guide/usage/linter/quickstart)
- [oxlint 設定ファイルのリファレンス](https://oxc.rs/docs/guide/usage/linter/config-file-reference)
