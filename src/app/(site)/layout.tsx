import { Footer } from "@/components/footer";
import { FloatingWhatsApp } from "@/components/floating-whatsapp";
import { Header } from "@/components/header";
import { LanguageProvider } from "@/components/language-provider";

export const dynamic = "force-dynamic";

export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <LanguageProvider>
      <Header />
      <main>{children}</main>
      <Footer />
      <FloatingWhatsApp />
    </LanguageProvider>
  );
}
