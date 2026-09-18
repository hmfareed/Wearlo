import React from "react";
import { getProductsAction, getCategoriesAction } from "@/actions/admin";
import { ProductCatalogClient } from "./ProductCatalogClient";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const [productsRes, categoriesRes] = await Promise.all([
    getProductsAction(),
    getCategoriesAction(),
  ]);

  const products = JSON.parse(JSON.stringify(productsRes.data || []));
  const categories = JSON.parse(JSON.stringify(categoriesRes.data || []));

  return (
    <ProductCatalogClient
      initialProducts={products}
      categories={categories}
    />
  );
}
