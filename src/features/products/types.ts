import type { CategorySlug } from "./constants/categories";
import type { SortOption } from "./constants/sortOptions";

export interface PackOption {
  readonly id: string;
  readonly pieces: number;
  readonly price: number;
  readonly oldPrice?: number;
}

export interface Product {
  readonly id: string;
  readonly nameEn: string;
  readonly nameAr: string;
  readonly descriptionEn: string;
  readonly descriptionAr: string;
  readonly image: string;
  readonly imagePaths?: readonly string[];
  readonly thumbnail?: string;
  readonly extraImages?: readonly string[];
  readonly category: CategorySlug;
  readonly createdAt: string;
  readonly packs: readonly PackOption[];
  readonly isActive?: boolean;
  readonly updatedAt?: string;
  readonly stockUnits: number;
}

export interface ProductsQuery {
  readonly category: CategorySlug | null;
  readonly query: string;
  readonly sort: SortOption;
  readonly page: number;
  readonly pageSize: number;
}

export interface ProductsPage {
  readonly items: Product[];
  readonly total: number;
}
