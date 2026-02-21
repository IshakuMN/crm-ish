"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2, Sparkles, MapPin } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

import { productSchema, ProductFormValues } from "@/lib/schemas";
import { createProduct } from "@/lib/api";
import { generateSeo, improveText, suggestCategory } from "@/lib/seoHelpers";

export function CreateProductForm() {
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  // Initialize form with default values matching the type
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema) as any, // Cast resolver to any to bypass strict type checking mismatch
    defaultValues: {
      type: "product",
      name: "",
      code: "",
      unit: 116,
      category: 2477,
      global_category_id: 127,
      marketplace_price: 0,
      chatting_percent: 0,
      cashback_type: "lcard_cashback",
      description_short: "",
      description_long: "",
      seo_title: "",
      seo_description: "",
      seo_keywords: "",
      address: "",
      latitude: 0,
      longitude: 0,
    },
    mode: "onChange",
  });

  const handleNameBlur = async () => {
    const name = form.getValues("name");
    if (!name || name.length < 3) return;

    setAiLoading(true);
    try {
      // Parallel execution for mock AI services
      const [seo, cat] = await Promise.all([
        generateSeo(name),
        suggestCategory(name),
      ]);

      const currentValues = form.getValues();

      // Only auto-fill empty fields or always update if user just typed name?
      // Better logic: update if empty, to avoid overwriting user edits.
      if (!currentValues.seo_title) form.setValue("seo_title", seo.seo_title);
      if (!currentValues.seo_description)
        form.setValue("seo_description", seo.description);
      if (!currentValues.seo_keywords)
        form.setValue("seo_keywords", seo.keywords.join(", "));

      if (!currentValues.description_short)
        form.setValue("description_short", seo.description.substring(0, 150));

      // Always suggest category as it's hard to guess manually
      form.setValue("category", cat.categoryId);
      form.setValue("global_category_id", cat.globalCategoryId);

      toast.success("ИИ-предложения готовы!");
    } catch (error) {
      console.error(error);
    } finally {
      setAiLoading(false);
    }
  };

  const handleImproveDescription = async () => {
    const desc = form.getValues("description_long");
    if (!desc) {
      toast.warning("Пожалуйста, сначала введите описание.");
      return;
    }

    setAiLoading(true);
    try {
      const improved = await improveText(desc);
      form.setValue("description_long", improved);
      toast.success("Описание улучшено!");
    } catch (e) {
      toast.error("Не удалось улучшить текст");
    } finally {
      setAiLoading(false);
    }
  };

  async function onSubmit(data: ProductFormValues) {
    setLoading(true);
    try {
      const payload = {
        ...data,
        seo_keywords: data.seo_keywords
          ? data.seo_keywords.split(",").map((s) => s.trim())
          : [],
      };

      const result = await createProduct(payload as any);

      if (result.success) {
        toast.success("Товар успешно создан!");
        // Optional: redirect or reset
        form.reset();
      } else {
        toast.error(result.error || "Не удалось создать товар");
      }
    } catch (error) {
      toast.error("Произошла непредвиденная ошибка");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 pb-24">
        {/* Basic Info Section */}
        <Card>
          <CardHeader>
            <CardTitle>Основная информация</CardTitle>
            <CardDescription>
              Идентификация и категоризация товара.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem className="col-span-2">
                  <FormLabel>Название товара</FormLabel>
                  <div className="relative">
                    <FormControl>
                      <Input
                        placeholder="например, Беспроводные наушники Premium"
                        {...field}
                        onBlurCapture={() => handleNameBlur()}
                      />
                    </FormControl>
                    {aiLoading && (
                      <div className="absolute right-3 top-2.5 flex items-center gap-2 text-xs text-muted-foreground animate-pulse">
                        <Sparkles className="h-4 w-4" /> Генерирую...
                      </div>
                    )}
                  </div>
                  <FormDescription>
                    ИИ предложит SEO и категорию после ввода названия.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Артикул (SKU)</FormLabel>
                  <FormControl>
                    <Input placeholder="PROD-001" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>ID Категории</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* Pricing Section */}
        <Card>
          <CardHeader>
            <CardTitle>Цены и Конфигурация</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-6 sm:grid-cols-3">
            <FormField
              control={form.control}
              name="marketplace_price"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Цена</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.01" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="unit"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>ID Единицы</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="cashback_type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Тип кэшбэка</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Выберите тип кэшбэка" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="lcard_cashback">
                        Кэшбэк L-Card
                      </SelectItem>
                      <SelectItem value="bonus_points">
                        Бонусные баллы
                      </SelectItem>
                      <SelectItem value="none">Нет</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="chatting_percent"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Процент чаевых (%)</FormLabel>
                  <FormControl>
                    <Input type="number" max="100" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* Descriptions Section */}
        <Card>
          <CardHeader>
            <CardTitle>Описание товара</CardTitle>
            <CardDescription>
              Подробная информация о товаре для покупателей.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <FormField
              control={form.control}
              name="description_short"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Краткое описание</FormLabel>
                  <FormControl>
                    <Textarea
                      className="h-20"
                      placeholder="Краткое описание товара..."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Separator />

            <FormField
              control={form.control}
              name="description_long"
              render={({ field }) => (
                <FormItem>
                  <div className="flex justify-between items-center mb-2">
                    <FormLabel>Подробное описание</FormLabel>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleImproveDescription}
                      disabled={aiLoading}
                      className="h-8 gap-2 text-xs"
                    >
                      <Sparkles className="w-3 h-3 text-purple-500" />
                      ИИ Улучшение
                    </Button>
                  </div>
                  <FormControl>
                    <Textarea
                      className="min-h-[150px]"
                      placeholder="Полные технические характеристики и детали..."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* SEO Section */}
        <Card>
          <CardHeader>
            <CardTitle>SEO Оптимизация</CardTitle>
            <CardDescription>
              Управляйте тем, как ваш товар отображается в поисковых системах.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <FormField
              control={form.control}
              name="seo_title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>SEO Заголовок</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="seo_description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Мета-описание</FormLabel>
                  <FormControl>
                    <Textarea className="h-20 resize-none" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="seo_keywords"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Ключевые слова</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Ключевые слова через запятую..."
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Разделяйте ключевые слова запятыми.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* Location Section */}
        <Card>
          <CardHeader>
            <CardTitle>Местоположение</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Адрес самовывоза</FormLabel>
                  <div className="relative">
                    <FormControl>
                      <Input
                        placeholder="ул. Пушкина, д. Колотушкина..."
                        {...field}
                        className="pl-9"
                      />
                    </FormControl>
                    <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="latitude"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Широта</FormLabel>
                    <FormControl>
                      <Input type="number" step="any" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="longitude"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Долгота</FormLabel>
                    <FormControl>
                      <Input type="number" step="any" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
        </Card>

        {/* Sticky Footer Action Bar */}
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-background/80 backdrop-blur-md border-t flex justify-center z-50">
          <div className="container max-w-4xl flex justify-end gap-4 w-full">
            <Button
              type="button"
              variant="outline"
              onClick={() => form.reset()}
            >
              Сбросить
            </Button>
            <Button type="submit" disabled={loading} className="min-w-[150px]">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {loading ? "Отправка..." : "Создать товар"}
            </Button>
          </div>
        </div>
      </form>
    </Form>
  );
}
