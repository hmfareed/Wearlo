import React from "react";
import { notFound } from "next/navigation";
import { getProductByIdAction, getCategoriesAction } from "@/actions/admin";
import { ProductEditForm } from "./ProductEditForm";

export const dynamic = "force-dynamic";

interface EditProductPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditProductPage({ params }: EditProductPageProps) {
  const { id } = await params;

  const [productRes, categoriesRes] = await Promise.all([
    getProductByIdAction(id),
    getCategoriesAction(),
  ]);

  if (!productRes.success || !productRes.data) {
    notFound();
  }

  return (
    <ProductEditForm
      product={JSON.parse(JSON.stringify(productRes.data))}
      categories={JSON.parse(JSON.stringify(categoriesRes.data || []))}
    />
  );
}
