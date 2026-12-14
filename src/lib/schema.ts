// Build structured-data objects per PRD §8.5.
// Home: WebApplication + FAQPage + HowTo + BreadcrumbList + WebSite + Organization
// Inner tool pages: WebApplication + FAQPage + BreadcrumbList
// Support pages: BreadcrumbList (privacy) / BreadcrumbList + Organization (about)
import { SITE, SITE_NAME, type PageSpec, type SchemaType } from "./content.ts";

type Json = Record<string, unknown>;

function webApp(): Json {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: SITE_NAME,
    url: SITE + "/",
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
  };
}

function faqPage(faq: { q: string; a: string }[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

function howTo(): Json {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to use FancyFont",
    description: "Type text, pick a style, and copy it in three steps.",
    step: [
      { "@type": "HowToStep", name: "Type", text: "Type or paste your text into the input box at the top of the page." },
      { "@type": "HowToStep", name: "Pick a style", text: "Browse the styles — 12 popular ones show by default, or expand to see all 110." },
      { "@type": "HowToStep", name: "Copy", text: "Click the Copy button on the style you want, then paste it anywhere text is allowed." },
    ],
  };
}

function breadcrumb(page: PageSpec): Json {
  // Home: two-level (FancyFont > Home). Inner: three-level (FancyFont > Home > keyword).
  const base = [
    { name: SITE_NAME, url: SITE + "/" },
    { name: "Home", url: SITE + "/" },
  ];
  const items = page.path === "/"
    ? base
    : [...base, { name: page.h1, url: SITE + page.path }];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: it.url,
    })),
  };
}

function webSite(): Json {
  return { "@context": "https://schema.org", "@type": "WebSite", name: SITE_NAME, url: SITE + "/" };
}

function organization(): Json {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE + "/",
  };
}

export function buildSchemas(page: PageSpec): { type: SchemaType; data: Json }[] {
  const out: { type: SchemaType; data: Json }[] = [];
  for (const t of page.schemas) {
    if (t === "WebApplication") out.push({ type: t, data: webApp() });
    else if (t === "FAQPage") {
      if (page.faq.length) out.push({ type: t, data: faqPage(page.faq) });
    }
    else if (t === "HowTo") out.push({ type: t, data: howTo() });
    else if (t === "BreadcrumbList") out.push({ type: t, data: breadcrumb(page) });
    else if (t === "WebSite") out.push({ type: t, data: webSite() });
    else if (t === "Organization") out.push({ type: t, data: organization() });
  }
  return out;
}
