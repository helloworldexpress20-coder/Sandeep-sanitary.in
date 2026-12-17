import { ProductCard } from "@/components/product-card";
import type { Product } from "@/lib/types";

export function ProductGrid({ products, emptyMessage = "No products found." }: { products: Product[]; emptyMessage?: string }) {
  if (products.length === 0) {
    return (
      <div className="surface-card grid min-h-64 place-items-center p-10 text-center">
        <div>
          <p className="font-display text-2xl font-bold text-navy">{emptyMessage}</p>
          <p className="mt-2 text-sm text-slate-500">Try another search or contact the store for help finding a product.</p>
        </div>
      </div>
    );
  }
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}
    </div>
  );
}
