"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

export type SiteLanguage = "en" | "hi";

const translations: Record<string, string> = {
  Home: "होम",
  Products: "उत्पाद",
  Categories: "श्रेणियाँ",
  "Price Guide": "मूल्य सूची",
  Gallery: "गैलरी",
  Projects: "परियोजनाएँ",
  Reviews: "समीक्षाएँ",
  About: "हमारे बारे में",
  Contact: "संपर्क",
  "Explore all products": "सभी उत्पाद देखें",
  WhatsApp: "व्हाट्सऐप",
  "Global search": "उत्पाद खोजें",
  "Find the right product.": "सही उत्पाद खोजें।",
  Search: "खोजें",
  "Add to cart · Store pickup": "कार्ट में जोड़ें · दुकान से लें",
  "Added to cart": "कार्ट में जुड़ गया",
  "Price confirmation required": "कीमत की पुष्टि आवश्यक",
  Available: "उपलब्ध",
  "Out of stock": "स्टॉक में नहीं",
  "Enquire for availability": "उपलब्धता पूछें",
  Discontinued: "बंद किया गया",
  "Your wishlist": "आपकी पसंद",
  "Your wishlist is empty.": "आपकी पसंद की सूची खाली है।",
  "Add to cart": "कार्ट में जोड़ें",
  "Buy now · Pickup": "अभी खरीदें · पिकअप",
  "WhatsApp order": "व्हाट्सऐप ऑर्डर",
  "Ask on WhatsApp": "व्हाट्सऐप पर पूछें",
  "Call the store": "दुकान पर कॉल करें",
  "Items subtotal": "उत्पादों का कुल",
  "Total to confirm": "पुष्टि हेतु कुल",
  "Order total:": "ऑर्डर कुल:",
  "Order prepared": "ऑर्डर तैयार है",
  "Customer": "ग्राहक",
  "Remove": "हटाएँ",
  "Your shopping cart": "आपकी खरीदारी की कार्ट",
  "Choose for pickup.": "दुकान से लेने के लिए चुनें।",
  "STORE PICKUP ONLY": "केवल दुकान से पिकअप",
  "Pickup and payment": "पिकअप और भुगतान",
  "Customer details": "ग्राहक की जानकारी",
  "Your name": "आपका नाम",
  "Mobile number": "मोबाइल नंबर",
  "Email (optional)": "ईमेल (वैकल्पिक)",
  "Customer note (optional)": "संदेश (वैकल्पिक)",
  "Create order & continue to WhatsApp": "ऑर्डर बनाएँ और व्हाट्सऐप खोलें",
  "Continue to WhatsApp and send": "व्हाट्सऐप पर जाकर भेजें",
  "One step left in WhatsApp.": "व्हाट्सऐप पर एक कदम बाकी है।",
  "Your cart is empty.": "आपकी कार्ट खाली है।",
  "Browse products": "उत्पाद देखें",
  "Store pickup only": "केवल दुकान से पिकअप",
  "Pay at the shop": "दुकान पर भुगतान करें",
  "Wash Basins": "वॉश बेसिन",
  "Table Top Basins": "टेबल टॉप बेसिन",
  "Pedestal Basins": "पेडेस्टल बेसिन",
  "Wall Mounted Basins": "दीवार पर लगने वाले बेसिन",
  "Toilets and Commodes": "टॉयलेट और कमोड",
  "Bathroom Taps": "बाथरूम नल",
  "Basin Mixers": "बेसिन मिक्सर",
  Showers: "शॉवर",
  "Shower Panels": "शॉवर पैनल",
  "Kitchen Sinks": "किचन सिंक",
  "Bathroom Accessories": "बाथरूम एक्सेसरीज़",
  "Bathroom Cabinets": "बाथरूम कैबिनेट",
  Bathtubs: "बाथटब",
  "Bathroom Tiles": "बाथरूम टाइल्स",
  "Pipes and Fittings": "पाइप और फिटिंग",
  "Water Tanks": "पानी की टंकी",
  "Sanitaryware Brands": "सैनिटरीवेयर ब्रांड",
  "sample products": "नमूना उत्पाद",
  Sanitaryware: "सैनिटरीवेयर",
  "Bathroom Fittings": "बाथरूम फिटिंग",
  "Plumbing Materials": "प्लंबिंग सामग्री",
  "Water Storage": "पानी का भंडारण",
  "Paints & Painting Materials": "पेंट और पेंटिंग सामग्री",
  "Electrical & Lighting": "इलेक्ट्रिकल और लाइटिंग",
  "Home Improvement & Hardware": "घर सुधार और हार्डवेयर",
  "Wall Hung Basins": "दीवार पर लगने वाले बेसिन",
  "Western Toilets": "वेस्टर्न टॉयलेट",
  "Indian Toilets": "इंडियन टॉयलेट",
  "One-Piece Toilets": "वन पीस टॉयलेट",
  "Two-Piece Toilets": "टू पीस टॉयलेट",
  "Floor Mounted Toilets": "फ्लोर माउंटेड टॉयलेट",
  "Overhead Showers": "ओवरहेड शॉवर",
  "Health Faucets": "हेल्थ फॉसेट",
  "Interior Wall Paint": "इंटीरियर वॉल पेंट",
  "Exterior Wall Paint": "एक्सटीरियर वॉल पेंट",
  "Explore the range": "उत्पाद श्रेणियाँ",
  "Everything your home needs, in one place.": "घर की ज़रूरतें, एक ही जगह।",
  "Browse practical product families and contact the store for verified availability, brands, specifications and pricing.": "उपलब्धता, ब्रांड, जानकारी और कीमत की पुष्टि के लिए उत्पाद देखें और दुकान से संपर्क करें।",
  "View all categories": "सभी श्रेणियाँ देखें",
  "Catalogue preview": "उत्पाद कैटलॉग",
  "A clearer way to explore products.": "उत्पाद खोजने का आसान तरीका।",
  "The current entries are demonstration records until Sandeep Sanitary adds verified inventory and photography through the secure admin dashboard.": "Sandeep Sanitary द्वारा पुष्टि की गई जानकारी और तस्वीरें जोड़ने तक कुछ उत्पाद डेमो रिकॉर्ड हैं।",
  "Explore collection": "उत्पाद देखें",
  "Ask for help": "सहायता पूछें",
  "Why choose us": "हमें क्यों चुनें",
  "A local shopping experience with room to grow.": "स्थानीय दुकान, आपकी ज़रूरतों के साथ।",
  "Clear information, useful enquiry tools and a broad range of home improvement categories help customers shop with confidence.": "स्पष्ट जानकारी और उपयोगी उत्पाद श्रेणियाँ आपको सही खरीदारी में मदद करती हैं।",
  "Our store": "हमारी दुकान",
  "Your trusted local sanitary and home improvement destination.": "सैनिटरी और घर सुधार के लिए आपका भरोसेमंद स्थानीय स्टोर।",
  "A local store focused on practical home needs.": "घर की ज़रूरतों के लिए स्थानीय दुकान।",
  "Our location": "हमारा पता",
  "Easy to find at Ichak More.": "इचाक मोड़ पर आसानी से पहुँचें।",
  "New arrivals": "नए उत्पाद",
  "Recently added to the catalogue.": "कैटलॉग में हाल ही में जोड़े गए उत्पाद।",
  "Best sellers": "लोकप्रिय उत्पाद",
  "Based on completed store pickups.": "दुकान से लिए गए पूरे ऑर्डर के आधार पर।",
  "Only store-verified brands are listed.": "यहाँ दुकान द्वारा पुष्टि किए गए ब्रांड ही दिखाए जाते हैं।",
  "Product category": "उत्पाद श्रेणी",
  "Search smarter. Enquire faster.": "आसानी से खोजें, जल्दी पूछें।",
  "Related products": "मिलते-जुलते उत्पाद",
  "Customer voices": "ग्राहकों की राय",
  "Trust is built on genuine feedback.": "भरोसा असली अनुभव से बनता है।",
  "Contact & store location": "संपर्क और दुकान का पता",
  "Let’s talk about your project.": "अपने प्रोजेक्ट के बारे में बात करें।"
};

type LanguageContextValue = {
  language: SiteLanguage;
  setLanguage: (language: SiteLanguage) => void;
  t: (text: string) => string;
};

const LanguageContext = createContext<LanguageContextValue>({
  language: "en",
  setLanguage: () => undefined,
  t: (text) => text
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<SiteLanguage>("en");

  useEffect(() => {
    const saved = localStorage.getItem("sandeep-site-language");
    if (saved === "hi" || saved === "en") setLanguage(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    localStorage.setItem("sandeep-site-language", language);
  }, [language]);

  const value = useMemo<LanguageContextValue>(() => ({
    language,
    setLanguage,
    t: (text) => language === "hi" ? translations[text] ?? text : text
  }), [language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}
