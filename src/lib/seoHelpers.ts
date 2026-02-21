export interface SeoData {
  seo_title: string;
  description: string;
  keywords: string[];
}

/**
 * Mock helper to generate SEO content based on product name.
 * Simulates an AI call.
 */
export async function generateSeo(productName: string): Promise<SeoData> {
  // Artificial delay to mimic API latency
  await new Promise((resolve) => setTimeout(resolve, 800));

  const baseKey = productName.toLowerCase().trim();
  if (!baseKey) {
    return {
      seo_title: "",
      description: "",
      keywords: [],
    };
  }

  return {
    seo_title: `${productName} | Лучшая цена и качество`,
    description: `Купите ${productName} по самой выгодной цене. Высокое качество, быстрая доставка. Ознакомьтесь с нашим широким ассортиментом, включая ${productName}.`,
    keywords: [
      baseKey,
      `купить ${baseKey}`,
      `${baseKey} цена`,
      "интернет-магазин",
      "лучшие предложения",
    ],
  };
}

/**
 * Mock helper to improve product description text.
 */
export async function improveText(text: string): Promise<string> {
  await new Promise((resolve) => setTimeout(resolve, 600));

  if (!text) return "";

  // Simple improvement logic: Capitalise sentences, fix spacing, add some flair
  let improved = text.trim();
  // Capitalize first letter
  improved = improved.charAt(0).toUpperCase() + improved.slice(1);

  if (!improved.endsWith(".")) {
    improved += ".";
  }

  // Add marketing buzzwords if not present
  if (!improved.toLowerCase().includes("премиум")) {
    improved = "Премиум качество " + improved;
  }

  return improved;
}

/**
 * Mock helper to suggest category ID based on product name.
 */
export async function suggestCategory(
  productName: string,
): Promise<{ categoryId: number; globalCategoryId: number }> {
  await new Promise((resolve) => setTimeout(resolve, 500));

  const lower = productName.toLowerCase();

  // Deterministic mock logic based on keywords
  if (
    lower.includes("phone") ||
    lower.includes("mobile") ||
    lower.includes("iphone") ||
    lower.includes("samsung")
  ) {
    return { categoryId: 2477, globalCategoryId: 127 }; // Electronics category mock
  }

  if (
    lower.includes("shirt") ||
    lower.includes("dress") ||
    lower.includes("pants")
  ) {
    return { categoryId: 3001, globalCategoryId: 200 }; // Clothing mock
  }

  // Default fallback
  return { categoryId: 2477, globalCategoryId: 127 };
}
