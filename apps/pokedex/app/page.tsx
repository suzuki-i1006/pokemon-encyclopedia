import Link from "next/link";
import { fetchPokemonList } from "@pokemon-encyclopedia/poke-client";
import styles from "./page.module.css";

export default async function Home() {
  const pokemonList = await fetchPokemonList({ limit: 12, offset: 0 });

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <h1 style={{ marginBottom: 24 }}>Pokédex (PokeAPI)</h1>
        <div className={styles.intro}>
          <p>
            これは monorepo で分離した公開用アプリ（pokedex）です。PokeAPI
            から取得したポケモン情報を表示しています。
          </p>
          <p>管理画面（admin）を別アプリで動かせる構成になっています。</p>
          <ul>
            {pokemonList.map((pokemon) => (
              <li key={pokemon.id}>
                #{pokemon.id} {pokemon.name}
              </li>
            ))}
          </ul>
        </div>
        <div className={styles.ctas}>
          <Link href="/" className={styles.primary}>
            公開画面を更新する
          </Link>
          <a href="http://localhost:3001" className={styles.secondary}>
            管理画面へ
          </a>
        </div>
      </main>
    </div>
  );
}
