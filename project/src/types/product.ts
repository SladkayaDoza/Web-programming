export const CATEGORIES = ['balls', 'fitness', 'running', 'swimming'] as const;

export type Category = (typeof CATEGORIES)[number];

export interface ProductVariant {
  name: string;
  feature: string;
  price: number;
}

export interface Product {
  readonly id: string;
  title: string;
  sku: string;
  category: Category;
  price: number;
  addedAt: string;
  image: string | null;
  imageAlt: string | null;
  description: string;
  inStock: boolean;
  variants: readonly ProductVariant[];
}

export type NewProduct = Omit<Product, 'id'>;
