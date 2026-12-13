import { CATEGORIES } from "../../../products/constants/categories";
import { MAX_DESCRIPTION } from "../constants/productForm";
import type {
  PackErrors,
  ProductFormErrors,
  ProductFormValues,
  SaveProductInput,
} from "../types";

export type ProductValidation =
  | { valid: true; data: Omit<SaveProductInput, "id"> }
  | { valid: false; errors: ProductFormErrors };

export function validateProductForm(
  values: ProductFormValues,
): ProductValidation {
  const errors: ProductFormErrors = { packRows: {} };

  const nameEn = values.nameEn.trim();
  const nameAr = values.nameAr.trim();
  const descriptionEn = values.descriptionEn.trim();
  const descriptionAr = values.descriptionAr.trim();
  const category = CATEGORIES.find(
    (item) => item.slug === values.category,
  )?.slug;

  if (nameEn.length < 2) errors.nameEn = "admin.products.errors.name";
  if (nameAr.length < 2) errors.nameAr = "admin.products.errors.name";
  if (descriptionEn.length > MAX_DESCRIPTION)
    errors.descriptionEn = "admin.products.errors.description";
  if (descriptionAr.length > MAX_DESCRIPTION)
    errors.descriptionAr = "admin.products.errors.description";
  if (!category) errors.category = "admin.products.errors.category";
  if (values.images.length === 0)
    errors.images = "admin.products.errors.images";
  if (values.packs.length === 0)
    errors.packsGeneral = "admin.products.errors.packs";

  const seen = new Set<number>();
  const packs: SaveProductInput["packs"] = [];

  for (const row of values.packs) {
    const rowErrors: PackErrors = {};
    const pieces = Number(row.pieces);
    const price = Number(row.price);
    const stock = Number(row.stock);
    const oldPrice =
      row.oldPrice.trim() === "" ? undefined : Number(row.oldPrice);

    if (!Number.isInteger(pieces) || pieces < 1)
      rowErrors.pieces = "admin.products.errors.pieces";
    else if (seen.has(pieces))
      rowErrors.pieces = "admin.products.errors.piecesDuplicate";
    else seen.add(pieces);

    if (row.price.trim() === "" || !Number.isFinite(price) || price <= 0) {
      rowErrors.price = "admin.products.errors.price";
    }
    if (
      oldPrice !== undefined &&
      (!Number.isFinite(oldPrice) || oldPrice <= price)
    ) {
      rowErrors.oldPrice = "admin.products.errors.oldPrice";
    }
    if (row.stock.trim() === "" || !Number.isInteger(stock) || stock < 0) {
      rowErrors.stock = "admin.products.errors.stock";
    }

    if (Object.keys(rowErrors).length > 0) errors.packRows[row.key] = rowErrors;
    else
      packs.push({
        id: row.id,
        pieces,
        price,
        oldPrice,
        stock,
        stockDelta:
          row.baseStock === undefined ? undefined : stock - row.baseStock,
      });
  }

  const hasErrors =
    Object.keys(errors.packRows).length > 0 ||
    Boolean(
      errors.nameEn ||
      errors.nameAr ||
      errors.descriptionEn ||
      errors.descriptionAr ||
      errors.category ||
      errors.images ||
      errors.packsGeneral,
    );

  if (hasErrors || !category) return { valid: false, errors };

  return {
    valid: true,
    data: {
      nameEn,
      nameAr,
      descriptionEn,
      descriptionAr,
      category,
      packs,
      images: values.images.map((image) => ({
        path: image.path,
        full: image.full,
        thumb: image.thumb,
      })),
      isActive: values.isActive,
    },
  };
}
