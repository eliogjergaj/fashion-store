import { siteConfig } from "./config";

export interface InfoPage {
  title: string;
  description: string;
  sections: { heading?: string; body: string[] }[];
}

const s = siteConfig.shipping;

/** Static content pages. Edit the text here to match your business policies. */
export const infoPages: Record<string, InfoPage> = {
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
          `Dërgesat realizohen brenda ${s.deliveryDays} pas konfirmimit të porosisë në WhatsApp.`,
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
