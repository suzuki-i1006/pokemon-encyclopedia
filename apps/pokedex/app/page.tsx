import { Orbitron } from "next/font/google";
import GalleryClient from "../components/GalleryClient";
import { type PokemonSummary, fetchPokemonList } from "@pokemon-encyclopedia/poke-client";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

const orbitronFont = Orbitron({
  weight: "400",
  subsets: ["latin"],
});

type SearchParams = {
  q?: string | string[];
  lang?: string | string[];
  generation?: string | string[];
  color?: string | string[];
  theme?: string | string[];
  random?: string | string[];
  favorites?: string | string[];
  shiny?: string | string[];
  nostalgia?: string | string[];
};

type ThemeMode = "auto" | "light" | "dark";

type GenerationOption = {
  value: number;
  label: string;
  offset: number;
  limit: number;
};

const GENERATIONS: GenerationOption[] = [
  { value: 1, label: "Generation 1", offset: 0, limit: 151 },
  { value: 2, label: "Generation 2", offset: 151, limit: 100 },
  { value: 3, label: "Generation 3", offset: 251, limit: 135 },
  { value: 4, label: "Generation 4", offset: 386, limit: 107 },
  { value: 5, label: "Generation 5", offset: 493, limit: 156 },
  { value: 6, label: "Generation 6", offset: 649, limit: 72 },
  { value: 7, label: "Generation 7", offset: 721, limit: 88 },
  { value: 8, label: "Generation 8", offset: 809, limit: 96 },
  { value: 9, label: "Generation 9", offset: 905, limit: 120 },
];

const COLOR_OPTIONS = [
  { value: "", label: "All" },
  { value: "blue", label: "Blue" },
  { value: "pink", label: "Pink" },
  { value: "black", label: "Black" },
  { value: "red", label: "Red" },
  { value: "green", label: "Green" },
  { value: "yellow", label: "Yellow" },
  { value: "purple", label: "Purple" },
  { value: "brown", label: "Brown" },
  { value: "gray", label: "Gray" },
  { value: "white", label: "White" },
];

const NOSTALGIA_PACKS = [
  { value: "", label: "No nostalgia pack", generation: "1" },
  { value: "redblue", label: "Red Blue", generation: "1" },
  { value: "yellow", label: "Yellow", generation: "1" },
  { value: "goldsilver", label: "Gold Silver", generation: "2" },
  { value: "rubysapphire", label: "Ruby Sapphire", generation: "3" },
  { value: "diamondpearl", label: "Diamond Pearl", generation: "4" },
  { value: "blackwhite", label: "Black White", generation: "5" },
  { value: "xylg", label: "XY / LGPE", generation: "6" },
  { value: "sunmoon", label: "Sun Moon", generation: "7" },
  { value: "swordshield", label: "Sword Shield", generation: "8" },
  { value: "scarletviolet", label: "Scarlet Violet", generation: "9" },
];

function formatName(name: string) {
  return name
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function normalizeText(value: string | undefined) {
  return (value ?? "").trim().toLowerCase();
}

function parseBooleanParam(value: string | undefined) {
  return value === "1" || value === "true";
}

function parseNumberParam(value: string | undefined) {
  if (!value) {
    return undefined;
  }

  const parsed = Number.parseInt(value, 10);
  return Number.isNaN(parsed) ? undefined : parsed;
}

function findNostalgiaLabel(value: string | undefined) {
  if (!value) {
    return undefined;
  }

  return NOSTALGIA_PACKS.find((pack) => pack.value === value);
}

function getSelectedGeneration(value: string | undefined) {
  const parsed = parseNumberParam(value);
  const found = GENERATIONS.find((generation) => generation.value === parsed);

  return found ? found.value : GENERATIONS[0].value;
}

type HomeProps = {
  searchParams?: SearchParams | Promise<SearchParams>;
};

export default async function Home(props: HomeProps) {
  const resolvedSearchParams = ((await props.searchParams) ?? {}) as SearchParams;

  const query = normalizeText(
    Array.isArray(resolvedSearchParams?.q)
      ? resolvedSearchParams.q[0]
      : resolvedSearchParams?.q
  );

  const selectedLang = normalizeText(
    Array.isArray(resolvedSearchParams?.lang)
      ? resolvedSearchParams.lang[0]
      : resolvedSearchParams?.lang
  );

  const language: "ja" | "en" = selectedLang === "en" ? "en" : "ja";

  const selectedGeneration = getSelectedGeneration(
    Array.isArray(resolvedSearchParams?.generation)
      ? resolvedSearchParams.generation[0]
      : resolvedSearchParams?.generation
  );

  const selectedColor = normalizeText(
    Array.isArray(resolvedSearchParams?.color)
      ? resolvedSearchParams.color[0]
      : resolvedSearchParams?.color
  );

  const currentTheme = normalizeText(
    Array.isArray(resolvedSearchParams?.theme)
      ? resolvedSearchParams.theme[0]
      : resolvedSearchParams?.theme
  ) as ThemeMode;
  const theme: ThemeMode =
    currentTheme === "light" || currentTheme === "dark" ? currentTheme : "auto";

  const showFavoritesOnly = parseBooleanParam(
    Array.isArray(resolvedSearchParams?.favorites)
      ? resolvedSearchParams.favorites[0]
      : resolvedSearchParams?.favorites
  );

  const shouldRandom = parseBooleanParam(
    Array.isArray(resolvedSearchParams?.random)
      ? resolvedSearchParams.random[0]
      : resolvedSearchParams?.random
  );

  const showShinyMode = parseBooleanParam(
    Array.isArray(resolvedSearchParams?.shiny)
      ? resolvedSearchParams.shiny[0]
      : resolvedSearchParams?.shiny
  );

  const selectedNostalgia = findNostalgiaLabel(
    Array.isArray(resolvedSearchParams?.nostalgia)
      ? resolvedSearchParams.nostalgia[0]
      : resolvedSearchParams?.nostalgia
  );

  const effectiveGeneration = selectedNostalgia
    ? Number.parseInt(selectedNostalgia.generation, 10)
    : selectedGeneration;

  const generation =
    GENERATIONS.find((generationOption) => generationOption.value === effectiveGeneration) ??
    GENERATIONS[0];

  const shouldFetchSpeciesMeta = selectedColor !== "" || language === "ja";

  const isNeonMode = true;

  const pokemonList = await fetchPokemonList({
    limit: generation.limit,
    offset: generation.offset,
    withTypes: true,
    withJapaneseName: language === "ja",
    withBaseStats: false,
    withSpeciesMeta: shouldFetchSpeciesMeta,
  });

  const filteredPokemon = pokemonList.filter((pokemon: PokemonSummary) => {
    const jpName = (pokemon.japaneseName ?? "").toLowerCase();
    const enName = formatName(pokemon.name).toLowerCase();
    const matchName =
      language === "en"
        ? enName.includes(query)
        : jpName.includes(query) || enName.includes(query);

    const matchId = pokemon.id.toString().includes(query);
    const colorMatched =
      !selectedColor || (pokemon.color ?? "").toLowerCase() === selectedColor;

    if (query !== "" && !matchName && !matchId) {
      return false;
    }

    return colorMatched;
  });

  const sortedPokemon = [...filteredPokemon].sort((a, b) => a.id - b.id);

  const randomPokemonId =
    shouldRandom && sortedPokemon.length > 0
      ? sortedPokemon[Math.floor(Math.random() * sortedPokemon.length)]?.id
      : undefined;

  const isDarkTheme = theme === "dark";
  const pageThemeClass = isNeonMode ? styles.retroMode : "";

  return (
    <div
      className={`${styles.page} ${isDarkTheme ? "dark" : ""} ${
        isDarkTheme ? styles.pageDarkTheme : theme === "light" ? styles.pageLightTheme : ""
      } ${pageThemeClass} ${isNeonMode ? orbitronFont.variable : ""}`}
    >
      <main className={`${styles.main} ${styles.mainGallery}`}>
        <div className={styles.topShell}>
          <div className={styles.header}>
            <p className={styles.badge}>Pokédex Command Center</p>
            <h1>{isNeonMode ? "PokeDex Nexus" : "Pokémon Mission"}</h1>
            <p>
              Futuristic research database UI. Swipe, filter, and track your collection.
            </p>
            {selectedNostalgia ? (
              <p className={styles.subtleStat}>Nostalgia Pack: {selectedNostalgia.label}</p>
            ) : null}
            <p className={styles.subtleStat}>
              {generation.label} / Showing {generation.limit}
            </p>
          </div>

          <div className={styles.headerPills}>
            <span>Mode: {showShinyMode ? "Shiny" : "Normal"}</span>
            <span>Theme: {theme}</span>
            <span>View: {showFavoritesOnly ? "Collection" : "All"}</span>
          </div>
        </div>

        <section className={styles.toolbarPanel}>
          <form className={styles.toolbar} action="/" method="get">
            <select
              name="generation"
              defaultValue={String(effectiveGeneration)}
              className={styles.typeSelect}
              aria-label="Generation"
            >
              {GENERATIONS.map((generationOption) => (
                <option key={generationOption.value} value={generationOption.value}>
                  {generationOption.label}
                </option>
              ))}
            </select>

            <select
              name="color"
              defaultValue={selectedColor}
              className={styles.typeSelect}
              aria-label="Color filter"
            >
              {COLOR_OPTIONS.map((colorOption) => (
                <option key={colorOption.value} value={colorOption.value}>
                  {colorOption.label}
                </option>
              ))}
            </select>

            <select
              name="shiny"
              defaultValue={showShinyMode ? "1" : "0"}
              className={styles.typeSelect}
              aria-label="Image mode"
            >
              <option value="0">Normal</option>
              <option value="1">Shiny</option>
            </select>

            <select
              name="nostalgia"
              defaultValue={selectedNostalgia?.value ?? ""}
              className={styles.typeSelect}
              aria-label="Nostalgia pack"
            >
              {NOSTALGIA_PACKS.map((pack) => (
                <option key={pack.value} value={pack.value}>
                  {pack.label}
                </option>
              ))}
            </select>

            <select
              name="lang"
              defaultValue={language}
              className={styles.typeSelect}
              aria-label="Language"
            >
              <option value="ja">日本語</option>
              <option value="en">English</option>
            </select>

            <select
              name="theme"
              defaultValue={theme}
              className={styles.typeSelect}
              aria-label="Theme"
            >
              <option value="auto">Auto</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>

            <input
              name="q"
              defaultValue={query}
              placeholder="Name or Number"
              className={styles.searchInput}
              aria-label="Search by name or Pokédex number"
            />

            <select
              name="favorites"
              defaultValue={showFavoritesOnly ? "1" : "0"}
              className={styles.typeSelect}
              aria-label="Favorite only"
            >
              <option value="0">All</option>
              <option value="1">Favorites only</option>
            </select>

            <button className={styles.searchButton} type="submit">
              Search
            </button>
            <button className={styles.searchButton} type="submit" name="random" value="1">
              Random Pokémon
            </button>
            <a href="/" className={styles.resetLink}>
              Reset
            </a>
          </form>
        </section>

        <GalleryClient
          pokemon={sortedPokemon}
          randomId={randomPokemonId}
          showFavoritesOnly={showFavoritesOnly}
          language={language}
          theme={theme}
          showShiny={showShinyMode}
          nostalgia={selectedNostalgia?.value}
          isRetro={isNeonMode}
        />
      </main>
    </div>
  );
}