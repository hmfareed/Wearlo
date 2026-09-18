import React from "react";
import { getProductsAction, getCategoriesAction } from "@/actions/admin";
import { ProductCatalogClient } from "./ProductCatalogClient";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const [productsRes, categoriesRes] = await Promise.all([
    getProductsAction(),
    getCategoriesAction(),
  ]);

  const products = productsRes.data || [];
  const categories = categoriesRes.data || [];

  return (
    <ProductCatalogClient
      initialProducts={products}
      categories={categories}
    />
  );
}
