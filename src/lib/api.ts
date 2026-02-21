// Type definitions for the Product Creation payload
export interface ProductPayload {
  name: string;
  type: "product"; // Fixed type as per example
  description_short: string;
  description_long: string;
  code: string;
  unit: number; // example: 116 (maybe pieces?)
  category: number; // example: 2477
  cashback_type: string; // example: "lcard_cashback"
  seo_title: string;
  seo_description: string;
  seo_keywords: string[];
  global_category_id: number; // example: 127
  marketplace_price: number;
  chatting_percent: number; // example: 4
  address: string;
  latitude: number;
  longitude: number;
}

export interface ProductResponse {
  success: boolean;
  // Add other response fields if known, or generic record for unknown response structure
  data?: any;
  error?: string;
}

const API_ENDPOINT =
  "https://app.tablecrm.com/api/v1/nomenclature/?token=af1874616430e04cfd4bce30035789907e899fc7c3a1a4bb27254828ff304a77";

/**
 * Submits a new product to the CRM API.
 * @param product - The product data to submit
 * @returns The response from the API
 */
export async function createProduct(
  product: ProductPayload,
): Promise<ProductResponse> {
  try {
    const response = await fetch(API_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      // API expects a list of products, even for a single creation
      body: JSON.stringify([product]),
    });

    if (!response.ok) {
      // Attempt to parse error message from body if possible
      const errorText = await response.text();
      throw new Error(
        `API Error: ${response.status} ${response.statusText} - ${errorText}`,
      );
    }

    const data = await response.json();
    return { success: true, data };
  } catch (error) {
    console.error("Failed to create product:", error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Произошла неизвестная ошибка",
    };
  }
}
