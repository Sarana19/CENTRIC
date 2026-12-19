import type { TranslationKey } from "../../../core/l10n";
import type { CategorySlug } from "../../products/constants/categories";

export interface PackFormRow {
  key: string;
  id?: string;
  pieces: string;
  price: string;
  oldPrice: string;
}

export interface ImageItem {
  key: string;
  url: string;
  path?: string;
  full?: Blob;
  thumb?: Blob;
  sizeKb?: number;
}

export interface ProductImageInput {
  path?: string;
  full?: Blob;
  thumb?: Blob;
}

export interface SaveProductInput {
  id?: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  category: CategorySlug;
  stock: number;
  stockDelta?: number;
  packs: {
    id?: string;
    pieces: number;
    price: number;
    oldPrice?: number;
  }[];
  images: ProductImageInput[];
  removedImagePaths?: string[];
  isActive: boolean;
}

export interface ProductFormValues {
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  category: CategorySlug | "";
  stock: string;
  baseStock?: number;
  packs: PackFormRow[];
  images: ImageItem[];
  isActive: boolean;
}

export interface PackErrors {
  pieces?: TranslationKey;
  price?: TranslationKey;
  oldPrice?: TranslationKey;
}

export interface ProductFormErrors {
  nameEn?: TranslationKey;
  nameAr?: TranslationKey;
  descriptionEn?: TranslationKey;
  descriptionAr?: TranslationKey;
  category?: TranslationKey;
  images?: TranslationKey;
  packsGeneral?: TranslationKey;
  packRows: Record<string, PackErrors>;
  stock?: TranslationKey;
}
