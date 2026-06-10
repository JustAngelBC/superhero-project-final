export interface HeroUniverse {
  name: string;
  slug: string;
}

export interface Hero {
  id: number;
  nombre: string;
  slug: string;
  universo: string;
  universo_slug: string;
  poder: string;
  fortaleza?: string | null;
  resistencia?: string | null;
  debilidad?: string | null;
  descripcion: string;
  precio: number;
  stock: number;
  imagen_url: string;
  badge?: string | null;
  destacado: boolean;
  created_at?: string;
}
