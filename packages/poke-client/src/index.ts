export type PokemonSummary = {
  id: number;
  name: string;
  japaneseName?: string;
  detailUrl: string;
  imageUrl: string;
  types?: string[];
  color?: string;
  baseStats?: {
    hp: number;
    attack: number;
    defense: number;
    specialAttack: number;
    specialDefense: number;
    speed: number;
    total: number;
    durability: number;
  };
};

export type PokemonDetail = {
  id: number;
  name: string;
  japaneseName?: string;
  detailUrl: string;
  imageUrl: string;
  types: string[];
  height: number;
  weight: number;
  baseStats: {
    hp: number;
    attack: number;
    defense: number;
    specialAttack: number;
    specialDefense: number;
    speed: number;
    total: number;
    durability: number;
  };
  abilities: string[];
  color?: string;
  flavorText?: string;
  generation?: string;
  genus?: string;
  evolutionChainUrl?: string;
};

type RawPokemonListResponse = {
  results: Array<{
    name: string;
    url: string;
  }>;
};

type PokemonDetailResponse = {
  id: number;
  name: string;
  height: number;
  weight: number;
  types: Array<{
    type: {
      name: string;
    };
  }>;
  stats: Array<{
    base_stat: number;
    stat: {
      name:
        | "hp"
        | "attack"
        | "defense"
        | "special-attack"
        | "special-defense"
        | "speed";
    };
  }>;
  abilities: Array<{
    ability: {
      name: string;
      url: string;
    };
  }>;
  sprites?: {
    other?: {
      ["official-artwork"]?: {
        front_default?: string | null;
      };
    };
  };
};

type PokemonSpeciesResponse = {
  color: {
    name: string;
  };
  names: Array<{
    name: string;
    language: {
      name: string;
    };
  }>;
  flavor_text_entries?: Array<{
    flavor_text: string;
    language: {
      name: string;
    };
  }>;
  genera?: Array<{
    genus: string;
    language: {
      name: string;
    };
  }>;
  generation?: {
    name: string;
  };
  evolution_chain?: {
    url: string;
  };
};

type EvolutionChainResponse = {
  chain: {
    species: {
      url: string;
    };
    evolves_to: Array<EvolutionChainResponse["chain"]>;
  };
};

const API_BASE_URL = "https://pokeapi.co/api/v2/pokemon";

export type FetchPokemonListParams = {
  limit?: number;
  offset?: number;
  withTypes?: boolean;
  withJapaneseName?: boolean;
  withBaseStats?: boolean;
  withSpeciesMeta?: boolean;
};

type CacheEntry<T> = Promise<T | null>;

const detailResponseCache = new Map<string, CacheEntry<PokemonDetailResponse>>();
const speciesResponseCache = new Map<string, CacheEntry<PokemonSpeciesResponse>>();
const evolutionChainCache = new Map<string, CacheEntry<EvolutionChainResponse>>();

async function fetchJsonWithCache<T>(
  url: string,
  cache: Map<string, CacheEntry<T>>,
  revalidateSeconds = 60 * 60 * 24
): Promise<T | null> {
  const cached = cache.get(url);
  if (cached) {
    return cached;
  }

  const request = fetch(url, {
    next: {
      revalidate: revalidateSeconds,
    },
  }).then(async (response) => {
    if (!response.ok) {
      throw new Error("fetch failed");
    }
    return response.json() as Promise<T>;
  });

  cache.set(url, request);
  request.catch(() => {
    cache.delete(url);
  });

  return request.catch(() => null);
}

function parsePokemonId(url: string): number {
  const segments = url.replace(/\/+$/, "").split("/");
  return Number(segments.at(-1) ?? 0);
}

function parseJapaneseLabel(
  items: { name: string; language: { name: string } }[]
): string | undefined {
  return (
    items.find((item) => item.language.name === "ja")?.name ??
    items.find((item) => item.language.name === "ja-Hrkt")?.name
  );
}

function parsePokemonStats(stats: PokemonDetailResponse["stats"]) {
  const lookup = Object.fromEntries(
    stats.map((item) => [item.stat.name, item.base_stat])
  ) as Record<
    "hp" | "attack" | "defense" | "special-attack" | "special-defense" | "speed",
    number
  >;

  const hp = lookup.hp ?? 0;
  const attack = lookup.attack ?? 0;
  const defense = lookup.defense ?? 0;
  const specialAttack = lookup["special-attack"] ?? 0;
  const specialDefense = lookup["special-defense"] ?? 0;
  const speed = lookup.speed ?? 0;

  return {
    hp,
    attack,
    defense,
    specialAttack,
    specialDefense,
    speed,
    total: hp + attack + defense + specialAttack + specialDefense + speed,
    durability: hp * defense,
  };
}

export async function fetchPokemonList({
  limit = 20,
  offset = 0,
  withTypes = false,
  withJapaneseName = false,
  withBaseStats = false,
  withSpeciesMeta = false,
}: FetchPokemonListParams = {}): Promise<PokemonSummary[]> {
  const response = await fetch(`${API_BASE_URL}?limit=${limit}&offset=${offset}`);

  if (!response.ok) {
    throw new Error("PokeAPI request failed");
  }

  const data = (await response.json()) as RawPokemonListResponse;

  const list = data.results.map((pokemon) => {
    const id = parsePokemonId(pokemon.url);
    return {
      id,
      name: pokemon.name,
      detailUrl: pokemon.url,
      imageUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`,
    };
  });

  if (!withTypes && !withJapaneseName && !withBaseStats && !withSpeciesMeta) {
    return list;
  }

  const listWithTypes = await Promise.all(
    list.map(async (pokemon) => {
      const needDetail = withTypes || withBaseStats;
      const detailPromise = needDetail
        ? fetchJsonWithCache<PokemonDetailResponse>(pokemon.detailUrl, detailResponseCache)
        : Promise.resolve(null);
      const needSpecies = withJapaneseName || withSpeciesMeta;
      const speciesPromise = needSpecies
        ? fetchJsonWithCache<PokemonSpeciesResponse>(
            `${API_BASE_URL}-species/${pokemon.id}`,
            speciesResponseCache
          )
        : Promise.resolve(null);

      const [detailData, speciesData] = await Promise.all([
        detailPromise,
        speciesPromise,
      ]);

      const types = detailData
        ? detailData.types.map((typeItem) => typeItem.type.name)
        : [];

      const baseStats = detailData ? parsePokemonStats(detailData.stats) : undefined;
      const resolvedBaseStats = withBaseStats ? baseStats : undefined;

      const japaneseName = speciesData ? parseJapaneseLabel(speciesData.names) : undefined;
      const color = speciesData?.color?.name;

      return {
        ...pokemon,
        types,
        baseStats: resolvedBaseStats,
        japaneseName,
        color: withSpeciesMeta ? color : undefined,
      };
    })
  );

  return listWithTypes;
}

export async function fetchPokemonDetail(idOrName: string | number): Promise<PokemonDetail | null> {
  const detailData = await fetchJsonWithCache<PokemonDetailResponse>(
    `${API_BASE_URL}/${idOrName}`,
    detailResponseCache
  );

  if (!detailData) {
    return null;
  }

  const speciesData = await fetchJsonWithCache<PokemonSpeciesResponse>(
    `${API_BASE_URL}-species/${detailData.id}`,
    speciesResponseCache
  );

  const japaneseName = speciesData ? parseJapaneseLabel(speciesData.names) : undefined;
  const flavorText =
    speciesData?.flavor_text_entries?.find((entry) => entry.language.name === "ja")?.flavor_text ??
    speciesData?.flavor_text_entries?.find((entry) => entry.language.name === "en")?.flavor_text;
  const genus = speciesData?.genera?.find((item) => item.language.name === "ja")?.genus;
  const color = speciesData?.color?.name;
  const generation = speciesData?.generation?.name;

  const baseStats = parsePokemonStats(detailData.stats);

  return {
    id: detailData.id,
    name: detailData.name,
    japaneseName,
    detailUrl: `${API_BASE_URL}/${detailData.id}`,
    imageUrl:
      detailData.sprites?.other?.["official-artwork"]?.front_default ??
      `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${detailData.id}.png`,
    types: detailData.types.map((typeItem) => typeItem.type.name),
    height: detailData.height,
    weight: detailData.weight,
    baseStats,
    abilities: detailData.abilities.map((abilityItem) => abilityItem.ability.name),
    color,
    flavorText: flavorText?.replace(/[\f\n]/g, " "),
    generation,
    genus,
    evolutionChainUrl: speciesData?.evolution_chain?.url,
  };
}

export async function fetchPokemonEvolutionChain(chainUrl: string): Promise<number[]> {
  const chainData = await fetchJsonWithCache<EvolutionChainResponse>(
    chainUrl,
    evolutionChainCache
  );

  if (!chainData) {
    return [];
  }

  const ids: number[] = [];
  const visited = new Set<number>();

  const walk = (node: EvolutionChainResponse["chain"]) => {
    const id = parsePokemonId(node.species.url);
    if (!Number.isNaN(id) && !visited.has(id)) {
      visited.add(id);
      ids.push(id);
    }

    for (const next of node.evolves_to ?? []) {
      walk(next);
    }
  };

  walk(chainData.chain);

  return ids;
}
