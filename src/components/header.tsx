import { getSettings } from "@/lib/db";
import { HeaderClient } from "@/components/header-client";

export async function Header() {
  return <HeaderClient settings={await getSettings()} />;
}
