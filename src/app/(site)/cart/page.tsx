import { CartPage } from "@/components/cart-page";
import { getSettings } from "@/lib/db";

export const metadata = {
  title: "Shopping Cart",
  description: "Prepare a WhatsApp order for store pickup at Sandeep Sanitary, Ichak More, Hazaribagh.",
  robots: { index: false, follow: false }
};

export default async function CartRoute() {
  return <CartPage settings={await getSettings()} />;
}
