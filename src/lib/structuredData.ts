/**
 * Schema.org structured data — ported verbatim from the original index.html.
 * Earns the Google local panel, FAQ rich results, and Sitelinks eligibility.
 */
const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://inidetowash.netlify.app";

export const businessSchema = {
  "@context": "https://schema.org",
  "@type": "AutoWash",
  "@id": `${SITE}/#business`,
  name: "Inideto Wash",
  alternateName: "INIDETO WASH",
  description:
    "Abuja's mobile car wash marketplace. We connect car owners with vetted independent washers who travel to your home, office, or estate. Book and pay online — your washer comes to you.",
  url: SITE,
  logo: {
    "@type": "ImageObject",
    url: `${SITE}/images/topbanner.png`,
    width: 1200,
    height: 630,
  },
  image: `${SITE}/images/topbanner.png`,
  telephone: ["+2349032033397", "+2349151529658"],
  email: "inidetowash@gmail.com",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Abuja",
    addressRegion: "Federal Capital Territory",
    addressCountry: "NG",
  },
  geo: { "@type": "GeoCoordinates", latitude: 9.0579, longitude: 7.4951 },
  areaServed: [
    "Kubwa", "Gwarinpa", "Dutse", "Karsana", "Arab Road", "Jabi", "Wuse",
    "Wuse 2", "Utako", "Lugbe", "Life Camp", "Maitama", "Asokoro", "Guzape",
    "Garki", "Central Business District",
  ].map((name) => ({ "@type": "Place", name: `${name}, Abuja` })),
  currenciesAccepted: "NGN",
  paymentAccepted: "OPay",
  priceRange: "₦5,000 – ₦35,000",
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: "07:00",
      closes: "19:00",
    },
  ],
  serviceType: "Mobile Car Wash",
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Inideto Wash Services",
    itemListElement: [
      {
        "@type": "Offer",
        name: "Exterior Wash",
        priceSpecification: {
          "@type": "PriceSpecification",
          priceCurrency: "NGN",
          minPrice: "5000",
          maxPrice: "14500",
        },
        availability: "https://schema.org/InStock",
      },
      {
        "@type": "Offer",
        name: "Exterior + Interior Wash",
        priceSpecification: {
          "@type": "PriceSpecification",
          priceCurrency: "NGN",
          minPrice: "9000",
          maxPrice: "18500",
        },
        availability: "https://schema.org/InStock",
      },
      {
        "@type": "Offer",
        name: "Monthly Car Wash Plan",
        priceSpecification: { "@type": "PriceSpecification", priceCurrency: "NGN", price: "25000" },
        availability: "https://schema.org/InStock",
      },
    ],
  },
  sameAs: ["https://www.instagram.com/inidetowash"],
};

export const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    [
      "Do I need to bring water for the car wash?",
      "No. Your washer brings all equipment and cleaning supplies. You only need to have water access available on-site — a tap, hose, or estate water supply. If you have no water access at all, contact us on WhatsApp before booking.",
    ],
    [
      "Where in Abuja does Inideto Wash operate?",
      "Inideto Wash currently serves Kubwa, Byazhin, Arab Road, Dawaki, Dutse Alhaji, Gwarinpa, Life Camp, Kafe, Karsana, Jahi, Wuse, Wuse 2, Utako, Wuye, Katampe, Jabi, Maitama, Asokoro, Guzape, Garki, the Central Business District, Lugbe, Lokogoma, Galadimawa, Apo, Gudu, and Durumi.",
    ],
    [
      "How do I pay for a car wash booking?",
      "Payment is made online via OPay transfer when you complete your booking. We do not accept cash or pay-on-arrival. Full payment is required upfront to confirm your booking.",
    ],
    [
      "How do I know my booking is confirmed?",
      "After payment, you receive a unique booking reference code via WhatsApp. This is your proof of payment — show it to your washer when they arrive.",
    ],
    [
      "Can I book a car wash for more than one car?",
      "Yes. You can book for up to 3 vehicles in one booking. Multi-vehicle discounts apply automatically: 15% off the second vehicle and 25% off extra vehicles beyond that.",
    ],
    [
      "Is there a monthly car wash subscription?",
      "Yes. The Monthly Plan costs ₦25,000 and covers 4 washes per month for one vehicle, delivered to your location.",
    ],
    [
      "What is Inideto Wash's cancellation policy?",
      "Cancel more than 2 hours before your slot and receive a 90% refund. Cancel less than 2 hours before and the full transport fee is paid to your washer, with the wash fee refunded minus a 10% platform fee. If your washer fails to arrive within 30 minutes of the scheduled time, you receive a 100% full refund.",
    ],
    [
      "How do I track my washer in real time?",
      "Once your washer is on the way, a live tracking link is available on your booking screen. You can also return to the site anytime, enter your booking code under 'Find my booking', and tap the Track button for any active job.",
    ],
    [
      "How do I contact Inideto Wash admin?",
      "WhatsApp (fastest): 0903 203 3397. Calls: 0903 203 3397 or 0915 152 9658. Email: inidetowash@gmail.com. We're available 7am to 7pm daily.",
    ],
  ].map(([q, a]) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: a },
  })),
};

export const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE}/#website`,
  name: "Inideto Wash",
  alternateName: "INIDETO WASH",
  url: SITE,
  description:
    "Abuja's mobile car wash marketplace — book a professional car wash online and a vetted washer comes to your home, office, or estate anywhere in Abuja.",
  inLanguage: "en-NG",
  publisher: { "@id": `${SITE}/#business` },
  copyrightYear: "2026",
};
