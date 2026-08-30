export interface CatalogRarity {
  id: string;
  code: string;
  name: string;
  order: number;
  color: string | null;
}

export interface CatalogGeneration {
  id: string;
  code: string;
  name: string;
}

export interface CatalogCollection {
  id: string;
  code: string;
  name: string;
  description: string | null;
  _count: { cards: number };
}

export interface CatalogCardListItem {
  id: string;
  code: string;
  cardCode: string;
  number: number;
  isSecret: boolean;
  imageUrl: string | null;
  variant: { code: string; name: string };
  creature: {
    id: string;
    name: string;
    species: string | null;
    biome: string | null;
  };
  rarity: {
    code: string;
    name: string;
    color: string | null;
  };
  collection: {
    code: string;
    name: string;
  };
}

export interface CardsResponse {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  cards: CatalogCardListItem[];
}

export interface CardDetail {
  id: string;
  code: string;
  number: number;
  isSecret: boolean;
  imageUrl: string | null;
  pricePoints: number | null;
  priceAmount: string | null;
  creature: {
    id: string;
    name: string;
    species: string | null;
    biome: string | null;
    description: string | null;
    core: { id: string; name: string } | null;
  };
  rarity: {
    code: string;
    name: string;
    color: string | null;
    order: number;
  };
  collection: {
    code: string;
    name: string;
    description: string | null;
  };
  generation: {
    code: string;
    name: string;
  };
  variants: {
    id: string;
    artUrl: string | null;
    animation: string | null;
    available: boolean;
    variant: { code: string; name: string };
  }[];
}
