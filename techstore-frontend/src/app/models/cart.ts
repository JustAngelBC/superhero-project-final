export interface CartHero {
  id: number;
  nombre: string;
  slug: string;
  precio: number;
  stock: number;
  imagen_url: string;
  badge?: string | null;
  poder: string;
}

export interface CartItem {
  id: number;
  hero_id: number;
  quantity: number;
  unit_price: number;
  total: number;
  hero: CartHero;
}

export interface CartSummary {
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
}

export interface CartResponse {
  items: CartItem[];
  summary: CartSummary;
}
