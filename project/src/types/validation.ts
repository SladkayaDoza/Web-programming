import type { Category, Product } from './product.js';

export interface ValidationContext {
  items: readonly Product[];
  currentId: string | null;
  today: string;
  category: Category | null;
  hasImage: boolean;
}

export type Validator = (value: string, context: ValidationContext) => string;

export type RuleMap = ReadonlyMap<string, readonly Validator[]>;
