export type PokemonSummary = {
  id: number;
  name: string;
  detailUrl: string;
  imageUrl: string;
};

type RawPokemonListResponse = {
  results: Array<{
    name: string;
    url: string;
  }>;
};

const API_BASE_URL = "https://pokeapi.co/api/v2/pokemon";

export type FetchPokemonListParams = {
  limit?: number;
  offset?: number;
};

function parsePokemonId(url: string): number {
  const segments = url.replace(/\/+$/, "").split("/");
  return Number(segments.at(-1) ?? 0);
}

export async function fetchPokemonList({
  limit = 20,
  offset = 0,
}: FetchPokemonListParams = {}): Promise<PokemonSummary[]> {
  const response = await fetch(`${API_BASE_URL}?limit=${limit}&offset=${offset}`);

  if (!response.ok) {
    throw new Error("PokeAPI request failed");
  }

  const data = (await response.json()) as RawPokemonListResponse;

  return data.results.map((pokemon) => {
    const id = parsePokemonId(pokemon.url);
    return {
      id,
      name: pokemon.name,
      detailUrl: pokemon.url,
      imageUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`,
    };
  });
}
