import { AdminProducts } from "@/components/admin/admin-products";
import { getCategories } from "@/lib/db";

export default async function AdminProductsPage() {
  return <AdminProducts categories={await getCategories()} />;
}
