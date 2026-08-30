export interface Prize {
  id: string;
  code: string;
  name: string | null;
  type: string;
  amount: number | null;
  pricePoints: number | null;
  stock: number | null;
  remaining: number | null;
  refId: string | null;
  imageUrl: string | null;
  description: string | null;
}
