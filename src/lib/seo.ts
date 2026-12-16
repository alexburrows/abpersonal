export const SITE_URL = "https://alexburrows.net";
export const SITE_NAME = "Alex Burrows";
export const DEFAULT_TITLE = "Alex Burrows | CTO & Solution Architect";
export const DEFAULT_DESCRIPTION =
  "CTO, Solution Architect, and full-stack developer with 20+ years' experience for PwC, BBC, Pfizer, and Toyota. PHP, Drupal, Laravel, Symfony, React, Next.js, and Astro.";
export const OG_IMAGE_URL = `${SITE_URL}/og-image.png`;
export const OG_IMAGE_ALT =
  "Alex Burrows — CTO & Solution Architect for enterprise platforms";

export const SOCIAL_PROFILES = [
  "https://linkedin.com/in/alexburrows",
  "https://github.com/alexburrows",
  "https://medium.com/@aburrows",
  "https://www.drupal.org/u/aburrows",
  "https://digidrop.io",
] as const;

type StructuredDataOptions = {
  url: string;
  title: string;
  description: string;
  isHome?: boolean;
};

export function buildStructuredData({
  url,
  title,
  description,
  isHome = false,
}: StructuredDataOptions) {
  const personId = `${SITE_URL}/#person`;
  const orgId = `${SITE_URL}/#organization`;
  const websiteId = `${SITE_URL}/#website`;
  const webpageId = `${url}#webpage`;
  const bookId = `${SITE_URL}/#drupal-8-blueprints`;

  const services = [
    {
      name: "Architecture & platform audit",
      description:
        "1–2 week fixed-scope review of codebase, hosting, security, and technical debt with a plain-English risk report and roadmap.",
    },
    {
      name: "Technical leadership / CTO",
      description:
        "Ongoing CTO-level direction (1–3 days per week) covering architecture decisions, hiring, engineering standards, and board reporting.",
    },
    {
      name: "Drupal upgrades & migrations",
      description:
        "Upgrades from older Drupal versions (7–11), migrations off legacy CMS platforms, or decoupled frontends with React, Next.js, or Astro.",
    },
    {
      name: "Hands-on platform delivery",
      description:
        "Senior full-stack engineering and architecture alongside your team in PHP, Drupal, Laravel, Symfony, and TypeScript from discovery to launch.",
    },
    {
      name: "Practical AI integration",
      description:
        "Production integration of Gemini, OpenAI, Claude, and local Ollama models with RAG, vector storage, document automation, and guardrails.",
    },
  ];

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": personId,
        name: "Alex Burrows",
        url: SITE_URL,
        image: OG_IMAGE_URL,
        jobTitle: "CTO, Solution Architect & Full-Stack Developer",
        description: DEFAULT_DESCRIPTION,
        email: "mailto:hello@alexburrows.net",
        knowsLanguage: "en-GB",
        address: {
          "@type": "PostalAddress",
          addressRegion: "Hampshire",
          addressCountry: "GB",
        },
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "enquiries",
          email: "hello@alexburrows.net",
          url: `${SITE_URL}/#contact`,
          availableLanguage: "English",
        },
        worksFor: {
          "@id": orgId,
        },
        memberOf: {
          "@type": "Organization",
          name: "Drupal Community Working Group",
        },
        sameAs: [...SOCIAL_PROFILES],
        knowsAbout: [
          "Technical Leadership",
          "Solution Architecture",
          "Full-Stack Development",
          "Enterprise Software Delivery",
          "PHP",
          "Drupal",
          "Laravel",
          "Symfony",
          "TypeScript",
          "JavaScript",
          "GraphQL",
          "REST APIs",
          "React",
          "Next.js",
          "Astro",
          "React Native",
          "Tailwind CSS",
          "Node.js",
          "Strapi",
          "AI Integration",
          "Gemini",
          "OpenAI",
          "Claude",
          "Ollama",
          "RAG",
          "LangChain",
          "Vector Databases",
          "AWS",
          "Google Cloud",
          "Upsun",
          "Vercel",
          "Netlify",
          "MySQL",
          "PostgreSQL",
          "MariaDB",
          "Elasticsearch",
        ],
      },
      {
        "@type": "ProfessionalService",
        "@id": orgId,
        name: "Digidrop Ltd",
        url: "https://digidrop.io",
        founder: {
          "@id": personId,
        },
        address: {
          "@type": "PostalAddress",
          addressRegion: "Hampshire",
          addressCountry: "GB",
        },
        areaServed: [
          {
            "@type": "Country",
            name: "United Kingdom",
          },
          "Worldwide",
        ],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Consulting and architecture services",
          itemListElement: services.map((service) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: service.name,
              description: service.description,
              provider: {
                "@id": personId,
              },
            },
          })),
        },
      },
      {
        "@type": "Book",
        "@id": bookId,
        name: "Drupal 8 Blueprints",
        author: {
          "@id": personId,
        },
        publisher: {
          "@type": "Organization",
          name: "Packt Publishing",
        },
        url: "https://www.amazon.co.uk/Drupal-Blueprints-along-creation-professional-grade-ebook/dp/B01AANEHPU",
        inLanguage: "en",
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: SITE_URL,
        name: SITE_NAME,
        description: DEFAULT_DESCRIPTION,
        inLanguage: "en-GB",
        publisher: {
          "@id": personId,
        },
      },
      {
        "@type": isHome ? "ProfilePage" : "WebPage",
        "@id": webpageId,
        url,
        name: title,
        description,
        inLanguage: "en-GB",
        isPartOf: {
          "@id": websiteId,
        },
        about: {
          "@id": personId,
        },
        ...(isHome
          ? {
              mainEntity: {
                "@id": personId,
              },
            }
          : {}),
      },
    ],
  };
}
