"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { type PokemonSummary } from "@pokemon-encyclopedia/poke-client";

const FAVORITES_KEY = "pokemon-gallery-favorites-v1";

type ThemeMode = "auto" | "light" | "dark";

type GalleryClientProps = {
  pokemon: PokemonSummary[];
  randomId?: number;
  showFavoritesOnly: boolean;
  language: "ja" | "en";
  theme: ThemeMode;
  showShiny: boolean;
  nostalgia?: string;
  isRetro?: boolean;
};

type BadgeStyle = {
  background: string;
  color: string;
  border: string;
};

const TYPE_STYLE: Record<string, BadgeStyle> = {
  normal: { background: "rgba(148, 163, 184, 0.5)", color: "#e2e8f0", border: "rgba(148, 163, 184, 0.8)" },
  fire: { background: "rgba(249, 115, 22, 0.4)", color: "#fed7aa", border: "rgba(251, 191, 36, 0.8)" },
  water: { background: "rgba(59, 130, 246, 0.35)", color: "#bfdbfe", border: "rgba(147, 197, 253, 0.8)" },
  electric: { background: "rgba(250, 204, 21, 0.4)", color: "#fde68a", border: "rgba(254, 240, 138, 0.8)" },
  grass: { background: "rgba(34, 197, 94, 0.35)", color: "#bbf7d0", border: "rgba(134, 239, 172, 0.8)" },
  ice: { background: "rgba(14, 165, 233, 0.35)", color: "#bfdbfe", border: "rgba(125, 211, 252, 0.8)" },
  fighting: { background: "rgba(239, 68, 68, 0.35)", color: "#fecaca", border: "rgba(248, 113, 113, 0.8)" },
  poison: { background: "rgba(168, 85, 247, 0.35)", color: "#ddd6fe", border: "rgba(196, 181, 253, 0.8)" },
  ground: { background: "rgba(180, 83, 9, 0.35)", color: "#fde68a", border: "rgba(245, 158, 11, 0.8)" },
  flying: { background: "rgba(96, 165, 250, 0.35)", color: "#dbeafe", border: "rgba(147, 197, 253, 0.8)" },
  psychic: { background: "rgba(236, 72, 153, 0.35)", color: "#fbcfe8", border: "rgba(249, 168, 212, 0.8)" },
  bug: { background: "rgba(101, 163, 13, 0.35)", color: "#dcfce7", border: "rgba(190, 242, 100, 0.8)" },
  rock: { background: "rgba(163, 163, 163, 0.35)", color: "#e5e7eb", border: "rgba(209, 213, 219, 0.8)" },
  ghost: { background: "rgba(99, 102, 241, 0.35)", color: "#ddd6fe", border: "rgba(167, 139, 250, 0.8)" },
  dragon: { background: "rgba(168, 85, 247, 0.4)", color: "#ddd6fe", border: "rgba(196, 181, 253, 0.8)" },
  dark: { background: "rgba(55, 65, 81, 0.45)", color: "#cbd5e1", border: "rgba(148, 163, 184, 0.8)" },
  steel: { background: "rgba(148, 163, 184, 0.3)", color: "#f1f5f9", border: "rgba(203, 213, 225, 0.8)" },
  fairy: { background: "rgba(244, 114, 182, 0.4)", color: "#fbcfe8", border: "rgba(251, 207, 232, 0.8)" },
};

function loadFavoriteIds(): number[] {
  if (typeof window === "undefined") {
    return [];
  }

  const raw = window.localStorage.getItem(FAVORITES_KEY);
  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter((value): value is number => Number.isSafeInteger(value));
  } catch {
    return [];
  }
}

function getDisplayName(pokemon: PokemonSummary, language: "ja" | "en") {
  const formatted = pokemon.name
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

  return language === "en" ? formatted : pokemon.japaneseName ?? formatted;
}

function getShinyImageUrl(imageUrl: string) {
  if (imageUrl.includes("/official-artwork/")) {
    return imageUrl.replace("/official-artwork/", "/official-artwork/shiny/");
  }

  return imageUrl;
}

function getLinkHref(
  pokemonId: number,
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
  return `/pokemon/${pokemonId}?${params.toString()}`;
}

function getTypeStyle(type: string): BadgeStyle {
  return TYPE_STYLE[type.toLowerCase()] ?? TYPE_STYLE.normal;
}

export default function GalleryClient({
  pokemon,
  randomId,
  showFavoritesOnly,
  language,
  theme,
  showShiny,
  nostalgia,
  isRetro,
}: GalleryClientProps) {
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const isRetroMode = Boolean(isRetro);

  useEffect(() => {
    setFavoriteIds(loadFavoriteIds());
  }, []);

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const visiblePokemon = useMemo(() => {
    if (!showFavoritesOnly) {
      return pokemon;
    }

    return pokemon.filter((pokemonItem) => favoriteSet.has(pokemonItem.id));
  }, [pokemon, showFavoritesOnly, favoriteSet]);

  const randomPokemon = useMemo(() => {
    if (randomId === undefined) {
      return pokemon[0];
    }

    return pokemon.find((pokemonItem) => pokemonItem.id === randomId) ?? pokemon[0];
  }, [pokemon, randomId]);

  const currentCollectionCount = useMemo(
    () => pokemon.filter((pokemonItem) => favoriteSet.has(pokemonItem.id)).length,
    [pokemon, favoriteSet]
  );

  const collectionRatio = useMemo(() => {
    if (pokemon.length === 0) {
      return 0;
    }

    return Math.min(100, Math.round((currentCollectionCount / pokemon.length) * 100));
  }, [pokemon.length, currentCollectionCount]);

  const toggleFavorite = (pokemonId: number) => {
    const next = favoriteSet.has(pokemonId)
      ? favoriteIds.filter((id) => id !== pokemonId)
      : [...favoriteIds, pokemonId];

    setFavoriteIds(next);
    window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
  };

  return (
    <div className={isRetroMode ? "space-y-8 retro-gal-wrap" : "space-y-7"}>
      <section className={isRetroMode ? "retro-gal-panel" : "rounded-3xl border border-white/20 bg-white/5 p-5 shadow-[0_20px_70px_rgba(2,8,23,0.45)] backdrop-blur-xl sm:p-6"}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className={isRetroMode ? "retro-gal-title" : "text-sm font-extrabold uppercase tracking-[0.16em] text-cyan-100"}>
            コレクションミッション
          </p>
          <p className={isRetroMode ? "retro-gal-chip" : "rounded-full border border-emerald-300/30 bg-emerald-900/30 px-3 py-1 text-xs font-semibold text-emerald-100"}>
            {showShiny ? "色違いモード" : "通常モード"}
          </p>
        </div>

        <p className={isRetroMode ? "text-sm font-semibold text-[#2f2f2f]" : "text-sm text-slate-200"}>
          図鑑カウンター：{currentCollectionCount}/{pokemon.length}体
        </p>

        <div
          className={isRetroMode
            ? "retro-meter"
            : "mt-3 h-2.5 w-full overflow-hidden rounded-full bg-white/10"
          }
        >
          <div
            className={
              isRetroMode
                ? "retro-meter-fill"
                : "h-full rounded-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-violet-400 shadow-[0_0_18px_rgba(56,189,248,0.6)] transition-[width] duration-300"
            }
            style={{ width: `${collectionRatio}%` }}
          />
        </div>
        <p className={isRetroMode ? "retro-gal-caption" : "mt-2 text-xs text-cyan-100/80"}>
          達成率 {collectionRatio}%
        </p>
      </section>

      {randomPokemon ? (
        <section aria-label="今日のポケモン" className="space-y-3">
          <p className={isRetroMode ? "retro-gal-label" : "text-sm font-bold tracking-wide text-cyan-100"}>今日のポケモン</p>
          <Link href={getLinkHref(randomPokemon.id, language, theme, showShiny, nostalgia)} className="block">
            <Card
              className={
                isRetroMode
                  ? "retro-gal-random"
                  : "overflow-hidden border-2 border-emerald-200/40 bg-gradient-to-br from-emerald-300/20 via-cyan-300/20 to-sky-300/20 px-6 py-6 text-slate-900 transition hover:scale-[1.01] hover:-translate-y-1 hover:shadow-2xl dark:text-white"
              }
            >
              <CardHeader className="items-start gap-1">
                <Badge className={isRetroMode ? "retro-gal-chip" : ""}>今日のピック</Badge>
                <CardTitle className={isRetroMode ? "text-2xl text-[#2b2b2b]" : "text-2xl"}>
                  {getDisplayName(randomPokemon, language)}
                </CardTitle>
              </CardHeader>

              <CardContent>
                <p className={isRetroMode ? "retro-gal-smalltext" : "text-sm text-slate-700 dark:text-slate-200"}>
                  #{randomPokemon.id.toString().padStart(3, "0")} ・ {(randomPokemon.types ?? []).join(" / ")}
                </p>

                <div className={isRetroMode ? "retro-artbox" : "relative mt-4 grid place-items-center overflow-hidden rounded-3xl bg-white/80 p-4 shadow-inner dark:bg-black/30"}>
                  <Image
                    src={showShiny ? getShinyImageUrl(randomPokemon.imageUrl) : randomPokemon.imageUrl}
                    alt={getDisplayName(randomPokemon, language)}
                    width={240}
                    height={240}
                    className={isRetroMode ? "pixelated" : "relative z-10 h-auto w-full max-w-[240px] object-contain"}
                    unoptimized
                  />
                </div>

                <p className={isRetroMode ? "retro-gal-caption" : "mt-3 text-xs text-slate-600 dark:text-slate-300"}>
                  タップして詳細にワープ
                </p>
              </CardContent>
            </Card>
          </Link>
        </section>
      ) : null}

      {showFavoritesOnly && visiblePokemon.length === 0 ? (
        <p className={isRetroMode ? "retro-gal-empty" : "rounded-xl border border-dashed border-sky-400/50 bg-sky-400/10 px-4 py-4 text-sm text-sky-100"}>
          コレクションがまだ空です。星をタップして図鑑を埋めていこう！
        </p>
      ) : null}

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4" aria-label="Pokémon gallery">
        {visiblePokemon.map((pokemonItem) => {
          const isFavorite = favoriteSet.has(pokemonItem.id);
          const displayImage = showShiny
            ? getShinyImageUrl(pokemonItem.imageUrl)
            : pokemonItem.imageUrl;

          return (
            <div
              key={pokemonItem.id}
              className={`relative overflow-hidden p-0 transition duration-200 ${
                isFavorite
                  ? isRetroMode
                    ? "retro-gal-card retro-gal-card-collected"
                    : "rounded-3xl border-emerald-300/70 shadow-[0_18px_55px_rgba(16,185,129,0.18)]"
                  : isRetroMode
                    ? "retro-gal-card"
                    : "rounded-3xl border-white/15 shadow-[0_18px_38px_rgba(2,6,23,0.35)]"
              }`}
            >
              <div className={isRetroMode ? "retro-corner" : "absolute right-0 top-0 h-20 w-20 rounded-full bg-gradient-to-br from-white/20 to-white/0 blur-[1px]"} />
              <Link
                href={getLinkHref(pokemonItem.id, language, theme, showShiny, nostalgia)}
                className="block"
                aria-label={`detail-${pokemonItem.id}`}
              >
                <CardHeader className={isRetroMode ? "gap-2 px-5 pt-5 pb-2 bg-[#f8f2ad]" : "gap-2 px-5 pt-5 pb-2"}>
                  <div className={isRetroMode ? "flex items-center justify-between gap-2 text-xs text-[#2b2b2b]" : "flex items-center justify-between gap-2 text-xs text-slate-200/90"}>
                    <span className={isRetroMode ? "retro-chip" : "rounded-full border border-white/20 bg-black/20 px-2 py-1"}>
                      #{pokemonItem.id.toString().padStart(3, "0")}
                    </span>
                    <span className={isFavorite ? (isRetroMode ? "text-[#1f4d1f]" : "text-emerald-300") : (isRetroMode ? "text-[#555]" : "text-slate-300")}>
                      {isFavorite ? "収録済み" : "未収録"}
                    </span>
                  </div>

                  <CardTitle className={isRetroMode ? "text-2xl leading-tight text-[#1f1f1f]" : "text-2xl leading-tight text-white/95"}>
                    {getDisplayName(pokemonItem, language)}
                  </CardTitle>
                </CardHeader>

                <CardContent className="px-5 pb-5">
                  <div className={isRetroMode ? "retro-artbox h-52" : "relative mb-3 grid h-52 place-items-center overflow-hidden rounded-2xl bg-black/20 p-2"}>
                    <Image
                      src={displayImage}
                      alt={getDisplayName(pokemonItem, language)}
                      width={230}
                      height={230}
                      className={isRetroMode ? "relative z-10 h-auto w-full max-w-[230px] object-contain pixelated" : "relative z-10 h-auto w-full max-w-[230px] object-contain transition duration-300 group-hover:scale-105"}
                      unoptimized
                    />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {(pokemonItem.types ?? []).map((type) => {
                      const style = getTypeStyle(type);

                      return (
                        <span
                          key={type}
                          className={isRetroMode ? "retro-type-chip" : "inline-flex rounded-full border px-3 py-1 text-[12px] font-semibold capitalize"}
                          style={{
                            background: style.background,
                            color: style.color,
                            borderColor: style.border,
                          }}
                        >
                          {type}
                        </span>
                      );
                    })}
                  </div>
                </CardContent>
              </Link>

              <Button
                type="button"
                size="icon"
                variant="ghost"
                className={`absolute right-2 top-2 z-10 h-8 w-8 border ${
                  isFavorite ? "bg-amber-400/90 text-slate-900" : "bg-slate-900/60 text-amber-200"
                } ${isRetroMode ? "retro-fav-btn" : ""}`}
                aria-label={`favorite-${pokemonItem.id}`}
                onClick={() => toggleFavorite(pokemonItem.id)}
              >
                {isFavorite ? "★" : "☆"}
              </Button>
            </div>
          );
        })}
      </section>
    </div>
  );
}
