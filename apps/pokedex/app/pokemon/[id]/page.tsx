import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Orbitron } from "next/font/google";
import styles from "../../page.module.css";
import {
  type PokemonDetail,
  fetchPokemonDetail,
  fetchPokemonEvolutionChain,
} from "@pokemon-encyclopedia/poke-client";

const orbitronFont = Orbitron({
  weight: "400",
  subsets: ["latin"],
});

type SearchParams = {
  lang?: string | string[];
  theme?: string | string[];
  shiny?: string | string[];
  nostalgia?: string | string[];
};

type ThemeMode = "auto" | "light" | "dark";

type PokemonDetailPageProps = {
  params: Promise<{ id: string }>;
  searchParams?: Promise<SearchParams>;
};

function parseTheme(value: string | undefined): ThemeMode {
  return value === "light" || value === "dark" ? value : "auto";
}

function normalizeLanguage(value: string | undefined): "ja" | "en" {
  return value === "en" ? "en" : "ja";
}

function formatName(name: string) {
  return name
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function getDisplayName(pokemon: PokemonDetail, language: "ja" | "en") {
  return language === "en" ? formatName(pokemon.name) : pokemon.japaneseName ?? formatName(pokemon.name);
}

function buildLocaleQuery(
  language: "ja" | "en",
  theme: ThemeMode,
  showShiny: boolean,
  nostalgia?: string
) {
  const params = new URLSearchParams();
  params.set("lang", language);
  params.set("theme", theme);
  if (showShiny) {
    params.set("shiny", "1");
  }
  if (nostalgia) {
    params.set("nostalgia", nostalgia);
  }
  return params.toString();
}

function parseBooleanParam(value: string | undefined) {
  return value === "1" || value === "true";
}

function toMeters(heightDeci: number) {
  return `${(heightDeci / 10).toFixed(1)} m`;
}

function toKilogram(weightHectogram: number) {
  return `${(weightHectogram / 10).toFixed(1)} kg`;
}

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function toDisplayImageUrl(imageUrl: string, showShiny: boolean) {
  if (!showShiny) {
    return imageUrl;
  }

  if (imageUrl.includes("/official-artwork/")) {
    return imageUrl.replace("/official-artwork/", "/official-artwork/shiny/");
  }

  return imageUrl;
}

async function buildEvolutionChain(ids: number[]) {
  const uniqueIds = Array.from(new Set(ids));
  const details = await Promise.all(uniqueIds.map((id) => fetchPokemonDetail(id)));
  return details.filter((value): value is PokemonDetail => value !== null);
}

export default async function PokemonDetailPage(props: PokemonDetailPageProps) {
  const params = await props.params;
  const resolvedSearchParams = (await props.searchParams) ?? {};

  const rawId = Number(params.id);
  if (Number.isNaN(rawId) || rawId <= 0) {
    notFound();
  }

  const language = normalizeLanguage(
    Array.isArray(resolvedSearchParams.lang)
      ? resolvedSearchParams.lang[0]
      : resolvedSearchParams.lang
  );

  const theme = parseTheme(
    Array.isArray(resolvedSearchParams.theme)
      ? resolvedSearchParams.theme[0]
      : resolvedSearchParams.theme
  );

  const showShiny = parseBooleanParam(
    Array.isArray(resolvedSearchParams.shiny)
      ? resolvedSearchParams.shiny[0]
      : resolvedSearchParams.shiny
  );

  const selectedNostalgia = Array.isArray(resolvedSearchParams.nostalgia)
    ? resolvedSearchParams.nostalgia[0]
    : resolvedSearchParams.nostalgia;

  const pokemon = await fetchPokemonDetail(rawId);
  if (!pokemon) {
    notFound();
  }

  const evolutionIds = pokemon.evolutionChainUrl
    ? await fetchPokemonEvolutionChain(pokemon.evolutionChainUrl)
    : [];

  const evolutionPokemon = await buildEvolutionChain(evolutionIds);
  const displayImage = toDisplayImageUrl(pokemon.imageUrl, showShiny);
  const isNeonMode = true;
  const localeQuery = buildLocaleQuery(language, theme, showShiny, selectedNostalgia);

  const pageClass = isNeonMode
    ? `${styles.retroMode} min-h-screen px-4 py-8 sm:px-6`
    : "min-h-screen px-4 py-8 sm:px-6";

  const panelClass = isNeonMode
    ? "retro-gal-panel p-6 sm:p-8"
    : "rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8";

  const heroPanelClass = isNeonMode
    ? "retro-gal-panel p-6"
    : "rounded-3xl bg-muted/50 p-6";

  const heroImageClass = isNeonMode
    ? "retro-artbox aspect-square place-items-center"
    : "grid aspect-square place-items-center rounded-3xl bg-white p-6 dark:bg-black/20";

  const metaTextClass = isNeonMode ? "text-sm text-[#93c5fd]" : "text-sm text-muted-foreground";
  const titleClass = isNeonMode
    ? "mt-1 text-4xl leading-tight font-black uppercase tracking-[0.06em] text-cyan-100 sm:text-5xl"
    : "mt-1 text-4xl leading-tight font-bold sm:text-5xl";
  const statClass = isNeonMode
    ? "rounded-xl border border-cyan-300/35 bg-[#0b1220] p-3 retro-gal-panel"
    : "rounded-2xl bg-muted/50 p-3";
  const tagClass = isNeonMode
    ? "retro-gal-chip"
    : "rounded-full border border-border bg-background px-3 py-1 text-xs font-semibold";
  const backLinkClass = isNeonMode
    ? "inline-flex w-fit rounded-md border border-cyan-300/35 bg-[#0f172a] px-4 py-2 text-sm font-semibold text-cyan-100 transition hover:bg-[#0b1a2f] retro-gal-chip"
    : "inline-flex w-fit rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold text-muted-foreground transition hover:text-foreground";
  const evolutionSectionClass = isNeonMode
    ? "retro-gal-panel sm:p-8"
    : "rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8";
  const evolutionCardClass = isNeonMode
    ? "retro-gal-card transition hover:-translate-y-0.5 hover:shadow-md"
    : "rounded-2xl border border-border bg-muted/50 p-4 transition hover:-translate-y-0.5 hover:shadow-md";
  const evolutionImageClass = isNeonMode
    ? "retro-artbox aspect-square place-items-center dark:bg-black/20"
    : "grid aspect-square place-items-center rounded-xl bg-white p-3 dark:bg-black/20";

  return (
    <div className={`${pageClass} ${theme === "dark" ? "dark" : ""} ${isNeonMode ? orbitronFont.variable : ""}`}>
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
        <Link href={`/?${localeQuery}`} className={backLinkClass}>
          Back to Gallery
        </Link>

        <section className={panelClass}>
          <div className="grid gap-8 lg:grid-cols-[360px,1fr]">
            <div className={heroPanelClass}>
              <div className={heroImageClass}>
                <Image
                  src={displayImage}
                  alt={getDisplayName(pokemon, language)}
                  width={320}
                  height={320}
                  className="h-full w-full max-w-[320px] object-contain"
                  unoptimized
                />
              </div>

              <p className={isNeonMode ? "mt-4 text-center text-xs tracking-[0.26em] text-[#94a3b8]" : "mt-4 text-center text-xs tracking-widest text-muted-foreground"}>
                #{pokemon.id.toString().padStart(3, "0")} / {capitalize(pokemon.types.join(" / "))}
              </p>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {pokemon.types.map((type) => (
                  <span key={type} className={tagClass}>
                    {type}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex min-w-0 flex-col justify-center gap-6">
              <div>
                <p className={metaTextClass}>{pokemon.generation ?? ""}</p>
                <h1 className={titleClass}>{getDisplayName(pokemon, language)}</h1>
                <p className={`mt-2 ${metaTextClass}`}>{pokemon.genus ?? ""}</p>
              </div>

              <p className={isNeonMode ? "text-base text-[#dbeafe]" : "text-base text-muted-foreground"}>
                {pokemon.flavorText}
              </p>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className={statClass}>
                  <p className="text-xs uppercase text-muted-foreground">No.</p>
                  <p className="text-lg font-semibold">{pokemon.id}</p>
                </div>
                <div className={statClass}>
                  <p className="text-xs uppercase text-muted-foreground">Height</p>
                  <p className="text-lg font-semibold">{toMeters(pokemon.height)}</p>
                </div>
                <div className={statClass}>
                  <p className="text-xs uppercase text-muted-foreground">Weight</p>
                  <p className="text-lg font-semibold">{toKilogram(pokemon.weight)}</p>
                </div>
                <div className={statClass}>
                  <p className="text-xs uppercase text-muted-foreground">Type count</p>
                  <p className="text-lg font-semibold">{pokemon.types.length}</p>
                </div>
              </div>

              <div>
                <p className="mb-2 text-sm font-semibold">Abilities</p>
                <div className="flex flex-wrap gap-2">
                  {pokemon.abilities.map((ability) => (
                    <span key={ability} className={tagClass}>
                      {ability}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {evolutionPokemon.length > 0 ? (
          <section className={evolutionSectionClass}>
            <h2 className="text-2xl font-semibold">Evolution line</h2>
            <p className={`mt-1 ${isNeonMode ? "text-sm text-[#93c5fd]" : "text-sm text-muted-foreground"}`}>
              Pokemon in the same evolution chain.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {evolutionPokemon.map((evolution) => (
                <Link
                  key={evolution.id}
                  href={`/pokemon/${evolution.id}?${localeQuery}`}
                  className={evolutionCardClass}
                >
                  <div className={evolutionImageClass}>
                    <Image
                      src={toDisplayImageUrl(evolution.imageUrl, showShiny)}
                      alt={getDisplayName(evolution, language)}
                      width={140}
                      height={140}
                      className="h-full w-full object-contain"
                      unoptimized
                    />
                  </div>
                  <p className="mt-3 text-center text-sm font-semibold">{getDisplayName(evolution, language)}</p>
                  <p className={isNeonMode ? "text-center text-xs text-[#94a3b8]" : "text-center text-xs text-muted-foreground"}>
                    #{evolution.id.toString().padStart(3, "0")}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}


