import { MessageCircle } from "lucide-react";
import { getSettings } from "@/lib/db";
import { getWhatsAppUrl } from "@/lib/utils";

export async function FloatingWhatsApp() {
  const settings = await getSettings();
  return (
    <a
      href={getWhatsAppUrl(settings.whatsapp, "Hello Sandeep Sanitary, I would like to enquire about your products.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Sandeep Sanitary on WhatsApp"
      className="pulse-ring fixed bottom-5 right-4 z-50 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-2xl transition hover:scale-105 sm:bottom-7 sm:right-7"
    >
      <MessageCircle className="h-7 w-7 fill-white" />
    </a>
  );
}
