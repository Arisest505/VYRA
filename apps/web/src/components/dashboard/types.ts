export interface FeaturedCard {
  code: string;
  name: string;
  rarityCode: string;
  rarityColor: string | null;
  imageUrl: string | null;
  variantCode?: string | null;
}
