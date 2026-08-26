export interface InventoryPack {
  id: string;
  type: string;
  refId: string;
  name: string | null;
  code: string | null;
  quantity: number;
  source: string;
  acquiredAt: string;
}

export interface InventoryCosmetic {
  id: string;
  code: string;
  name: string;
  type: string;
  imageUrl: string | null;
  acquiredAt: string;
}

export interface InventoryResponse {
  packs: InventoryPack[];
  items: InventoryPack[];
  cosmetics: InventoryCosmetic[];
  cards: { uniqueCards: number; totalCards: number };
}
