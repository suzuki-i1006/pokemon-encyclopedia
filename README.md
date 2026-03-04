# pokemon-encyclopedia (monorepo sample)

このリポジトリは `Next.js` の monorepo 構成を体験するために、以下の2アプリを用意しています。

- `apps/pokedex`: 公開向けの図鑑アプリ
- `apps/admin`: 管理画面（別アプリ）
- `packages/poke-client`: `PokeAPI` 呼び出しを共通化する共有パッケージ

## 起動手順

```bash
npm install
npm run dev:pokedex
```

別端末で管理画面を起動する場合:

```bash
npm run dev:admin
```

`docker compose` でまとめて起動する場合は以下:

```bash
docker compose up
```

- http://localhost:3000 -> `pokedex`
- http://localhost:3001 -> `admin`
