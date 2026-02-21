import { z } from "zod";

export const productSchema = z.object({
  name: z
    .string()
    .min(3, "Название должно содержать минимум 3 символа")
    .max(100, "Название слишком длинное"),
  type: z.literal("product"),
  code: z.string().min(1, "Артикул товара обязателен"),

  // Pricing
  marketplace_price: z.coerce.number().min(0, "Цена должна быть положительной"),
  chatting_percent: z.coerce
    .number()
    .min(0)
    .max(100, "Процент должен быть от 0 до 100"),
  cashback_type: z.string().min(1, "Тип кэшбэка обязателен"),
  unit: z.coerce
    .number()
    .int()
    .positive("ID единицы должен быть положительным числом"),

  // Descriptions
  description_short: z
    .string()
    .max(200, "Краткое описание должно быть лаконичным"),
  description_long: z
    .string()
    .min(10, "Подробное описание должно содержать детали"),

  // SEO
  seo_title: z.string().optional(),
  seo_description: z.string().optional(),
  seo_keywords: z.string().optional(), // Comma-separated string for input

  // Categories
  category: z.coerce.number().int().positive("ID категории обязателен"),
  global_category_id: z.coerce
    .number()
    .int()
    .positive("ID глобальной категории обязателен"),

  // Location
  address: z.string().min(5, "Адрес обязателен"),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
});

export type ProductFormValues = z.infer<typeof productSchema>;
