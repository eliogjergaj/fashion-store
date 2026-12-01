import { siteConfig } from "./config";
import type { Locale } from "./i18n/config";

export interface InfoPage {
  title: string;
  description: string;
  sections: { heading?: string; body: string[] }[];
}

const s = siteConfig.shipping;

/** Static content pages. Edit the text here to match your business policies. */
const sq: Record<string, InfoPage> = {
  "how-to-order": {
    title: "Si të porosisni",
    description: "Porosia përmes WhatsApp në pak hapa — pa regjistrim dhe pa pagesë online.",
    sections: [
      {
        body: [
          "1. Shfletoni produktet dhe hapni artikullin që ju intereson.",
          "2. Zgjidhni madhësinë, ngjyrën dhe sasinë, pastaj shtypni “Shto në shportë”. Mund të shtoni sa produkte të dëshironi.",
          "3. Hapni shportën dhe kontrolloni artikujt.",
          "4. Shtypni “Porosit përmes WhatsApp”. Hapet WhatsApp me një mesazh të gatshëm me emrat, kodet SKU, madhësitë, ngjyrat, sasitë dhe çmimet.",
          "5. Dërgoni mesazhin. Porosia konsiderohet e marrë vetëm pasi ta keni dërguar, dhe e konfirmuar vetëm pasi t’ju përgjigjemi ne.",
        ],
      },
      {
        heading: "Çfarë ndodh pastaj?",
        body: [
          "Ne kontrollojmë disponueshmërinë, ju konfirmojmë totalin me transportin dhe ju kërkojmë në bisedë të dhënat e dorëzimit. Faqja jonë nuk ruan asnjë të dhënë personale.",
        ],
      },
    ],
  },
  shipping: {
    title: "Transporti",
    description: "Kohët e dërgesës dhe kostot e transportit.",
    sections: [
      {
        body: [
          `Dërgesat realizohen brenda ${s.deliveryDays.sq} pas konfirmimit të porosisë në WhatsApp.`,
          `Transporti është falas për porositë mbi €${s.freeThreshold}. Për porositë e tjera, kostoja ju komunikohet në bisedë para konfirmimit.`,
          "Artikujt preorder dërgohen sapo të mbërrijnë — afati tregohet në faqen e produktit.",
        ],
      },
    ],
  },
  returns: {
    title: "Kthimet & ndërrimet",
    description: "Si të ktheni ose ndërroni një artikull.",
    sections: [
      {
        body: [
          `Keni ${s.returnDays} ditë nga dorëzimi për të kthyer ose ndërruar një artikull.`,
          "Artikulli duhet të jetë i papërdorur, në paketimin origjinal dhe me etiketat.",
          "Për të nisur një kthim, na shkruani në WhatsApp me kodin SKU të produktit.",
        ],
      },
    ],
  },
  "size-guide": {
    title: "Udhëzuesi i madhësive",
    description: "Tabela orientuese e madhësive për veshje dhe këpucë.",
    sections: [
      { heading: "Veshje (femra)", body: ["XS: 32–34 · S: 36 · M: 38 · L: 40 · XL: 42"] },
      { heading: "Veshje (meshkuj)", body: ["S: 46 · M: 48 · L: 50 · XL: 52 · XXL: 54"] },
      { heading: "Këpucë", body: ["Madhësitë janë në sistemin EU. Nëse jeni mes dy madhësive, zgjidhni më të madhen.", "Për pyetje rreth madhësisë, na shkruani në WhatsApp — ju ndihmojmë me kënaqësi."] },
    ],
  },
  contact: {
    title: "Kontakt",
    description: "Na kontaktoni për çdo pyetje.",
    sections: [
      {
        body: [
          "Mënyra më e shpejtë për të na kontaktuar është WhatsApp — butoni në këndin e ekranit hap bisedën direkt.",
          siteConfig.contactEmail ? `Email: ${siteConfig.contactEmail}` : "",
        ].filter(Boolean),
      },
    ],
  },
  about: {
    title: "Rreth nesh",
    description: `${siteConfig.name} — përzgjedhje e kujdesshme veshjesh, këpucësh dhe aksesorësh.`,
    sections: [
      {
        body: [
          `${siteConfig.name} sjell një përzgjedhje të kujdesshme veshjesh, këpucësh dhe aksesorësh për femra dhe meshkuj.`,
          "Besojmë te shërbimi personal: çdo porosi konfirmohet nga një person i ekipit tonë në WhatsApp.",
        ],
      },
    ],
  },
  privacy: {
    title: "Politika e privatësisë",
    description: "Si i trajtojmë të dhënat tuaja.",
    sections: [
      {
        heading: "Çfarë NUK ruajmë",
        body: [
          "Kjo faqe nuk kërkon dhe nuk ruan emrin, numrin e telefonit, adresën, fjalëkalime apo të dhëna pagese.",
          "Shporta dhe lista e të preferuarave ruhen vetëm në shfletuesin tuaj (localStorage) dhe përmbajnë vetëm referenca produktesh.",
        ],
      },
      {
        heading: "WhatsApp",
        body: ["Kur porosisni, ju na shkruani drejtpërdrejt në WhatsApp. Të dhënat që ndani aty përdoren vetëm për përpunimin e porosisë suaj."],
      },
      {
        heading: "Newsletter",
        body: ["Abonimi në newsletter është opsional dhe i ndarë nga porositë. Ruajmë vetëm adresën e email-it dhe mund të kërkoni fshirjen e saj në çdo kohë."],
      },
    ],
  },
  terms: {
    title: "Kushtet e përdorimit",
    description: "Kushtet që zbatohen për përdorimin e kësaj faqeje.",
    sections: [
      {
        body: [
          "Çmimet dhe disponueshmëria e shfaqur janë informative dhe konfirmohen në momentin e konfirmimit të porosisë në WhatsApp.",
          "Hapja e WhatsApp nga faqja nuk përbën porosi të konfirmuar. Porosia konfirmohet vetëm nga stafi ynë.",
          "Shtimi i produkteve në shportë nuk rezervon stokun.",
        ],
      },
    ],
  },
};

const en: Record<string, InfoPage> = {
  "how-to-order": {
    title: "How to order",
    description: "Order via WhatsApp in a few steps — no sign-up and no online payment.",
    sections: [
      {
        body: [
          "1. Browse the products and open the item you like.",
          "2. Choose the size, colour and quantity, then tap “Add to bag”. You can add as many products as you like.",
          "3. Open your bag and check the items.",
          "4. Tap “Order via WhatsApp”. WhatsApp opens with a ready-made message listing the names, SKU codes, sizes, colours, quantities and prices.",
          "5. Send the message. Your order counts as received only once you have sent it, and as confirmed only once we reply.",
        ],
      },
      {
        heading: "What happens next?",
        body: [
          "We check availability, confirm the total including shipping and ask for your delivery details in the chat. Our website does not store any personal data.",
        ],
      },
    ],
  },
  shipping: {
    title: "Shipping",
    description: "Delivery times and shipping costs.",
    sections: [
      {
        body: [
          `Orders are delivered within ${s.deliveryDays.en} after your order is confirmed on WhatsApp.`,
          `Shipping is free on orders over €${s.freeThreshold}. For other orders, the cost is shared with you in the chat before confirmation.`,
          "Preorder items ship as soon as they arrive — the expected date is shown on the product page.",
        ],
      },
    ],
  },
  returns: {
    title: "Returns & exchanges",
    description: "How to return or exchange an item.",
    sections: [
      {
        body: [
          `You have ${s.returnDays} days from delivery to return or exchange an item.`,
          "The item must be unworn, in its original packaging and with its tags.",
          "To start a return, message us on WhatsApp with the product's SKU code.",
        ],
      },
    ],
  },
  "size-guide": {
    title: "Size guide",
    description: "An indicative size chart for clothing and shoes.",
    sections: [
      { heading: "Clothing (women)", body: ["XS: 32–34 · S: 36 · M: 38 · L: 40 · XL: 42"] },
      { heading: "Clothing (men)", body: ["S: 46 · M: 48 · L: 50 · XL: 52 · XXL: 54"] },
      { heading: "Shoes", body: ["Sizes are in the EU system. If you are between two sizes, choose the larger one.", "Questions about sizing? Message us on WhatsApp — we're happy to help."] },
    ],
  },
  contact: {
    title: "Contact",
    description: "Get in touch with any question.",
    sections: [
      {
        body: [
          "The fastest way to reach us is WhatsApp — the button in the corner of the screen opens the chat directly.",
          siteConfig.contactEmail ? `Email: ${siteConfig.contactEmail}` : "",
        ].filter(Boolean),
      },
    ],
  },
  about: {
    title: "About us",
    description: `${siteConfig.name} — a careful selection of clothing, shoes and accessories.`,
    sections: [
      {
        body: [
          `${siteConfig.name} brings a careful selection of clothing, shoes and accessories for women and men.`,
          "We believe in personal service: every order is confirmed by a member of our team on WhatsApp.",
        ],
      },
    ],
  },
  privacy: {
    title: "Privacy policy",
    description: "How we handle your data.",
    sections: [
      {
        heading: "What we do NOT store",
        body: [
          "This website does not ask for or store your name, phone number, address, passwords or payment details.",
          "Your bag and wishlist are kept only in your browser (localStorage) and contain only product references.",
        ],
      },
      {
        heading: "WhatsApp",
        body: ["When you order, you message us directly on WhatsApp. Any details you share there are used only to process your order."],
      },
      {
        heading: "Newsletter",
        body: ["Subscribing to the newsletter is optional and separate from orders. We store only your email address, and you can ask us to delete it at any time."],
      },
    ],
  },
  terms: {
    title: "Terms of use",
    description: "The terms that apply to using this website.",
    sections: [
      {
        body: [
          "Prices and availability shown are for information and are confirmed when your order is confirmed on WhatsApp.",
          "Opening WhatsApp from the website is not a confirmed order. Orders are confirmed only by our staff.",
          "Adding products to your bag does not reserve stock.",
        ],
      },
    ],
  },
};

const PAGES: Record<Locale, Record<string, InfoPage>> = { sq, en };

/** Slugs are the same in every language. */
export const INFO_SLUGS = Object.keys(sq);

export function getInfoPage(lang: Locale, slug: string): InfoPage | null {
  return PAGES[lang][slug] ?? null;
}
