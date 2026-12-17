// shared/schema.js — v2.0 FINAL — 2026-12-17
// Single source of truth for all structured data.
// Exports constants (clinic, physician, website) + builders (medicalWebPage, faqPage, breadcrumb).
// Consumed by scripts/inject-ranking.mjs and (optionally) templates.

export const SITE_URL = "https://dermatologue-tanger.com";
export const CLINIC_ID = `${SITE_URL}/#clinic`;
export const DOCTOR_ID = `${SITE_URL}/#doctor`;
export const GBP_SHORT = "https://maps.app.goo.gl/rEakvyw7JUDBLaih8";
export const LAT = 35.778895142079854;
export const LON = -5.809551535581721;
export const REVIEW_DATE_DEFAULT = "2026-12-17";

export const clinicSchema = {
  "@context": "https://schema.org",
  "@type": "MedicalClinic",
  "@id": CLINIC_ID,
  "name": "Cabinet du Dr Yassir Chaibi",
  "alternateName": "Dermatologue à Tanger – Dr Yassir Chaibi",
  "legalName": "Cabinet du Dr Yassir Chaibi",
  "url": SITE_URL + "/",
  "logo": SITE_URL + "/public/logo.png",
  "image": SITE_URL + "/public/cabinet.jpg",
  "telephone": "+212539320407",
  "email": "contact@dermatologue-tanger.com",
  "priceRange": "$$",
  "currenciesAccepted": "MAD",
  "paymentAccepted": "Espèces, Carte bancaire",
  "medicalSpecialty": "Dermatology",
  "availableLanguage": ["fr", "ar"],
  "isAcceptingNewPatients": true,
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "39, avenue Prince Moulay Abdellah",
    "addressLocality": "Tanger",
    "addressRegion": "Tanger-Tétouan-Al Hoceïma",
    "postalCode": "90000",
    "addressCountry": "MA"
  },
  "geo": { "@type": "GeoCoordinates", "latitude": LAT, "longitude": LON },
  "hasMap": `https://www.google.com/maps/search/?api=1&query=${LAT},${LON}`,
  "areaServed": [
    { "@type": "City", "name": "Tanger" },
    { "@type": "AdministrativeArea", "name": "Tanger-Tétouan-Al Hoceïma" }
  ],
  "openingHoursSpecification": [
    { "@type": "OpeningHoursSpecification",
      "dayOfWeek": ["Monday","Tuesday","Wednesday","Thursday","Friday"],
      "opens": "09:00", "closes": "12:00" },
    { "@type": "OpeningHoursSpecification",
      "dayOfWeek": ["Monday","Tuesday","Wednesday","Thursday","Friday"],
      "opens": "13:00", "closes": "17:00" },
    { "@type": "OpeningHoursSpecification",
      "dayOfWeek": "Saturday",
      "opens": "10:00", "closes": "13:30" }
  ],
  "employee": { "@id": DOCTOR_ID },
  "founder": { "@id": DOCTOR_ID },
  // sameAs is completed at runtime from shared/social-links.js so the schema
  // never ships placeholder URLs. GBP short link is always first.
  "sameAs": []
};

// Complete identity links from the single source of truth already used by the site.
// cabdivin.com is excluded repo-wide (see shared/identity-config.js).
import { identityLinks } from "./social-links.js";
import { keepIdentityURL } from "./identity-config.js";
clinicSchema.sameAs = [GBP_SHORT, ...identityLinks.filter(keepIdentityURL)];

export const physicianSchema = {
  "@context": "https://schema.org",
  "@type": "Physician",
  "@id": DOCTOR_ID,
  "name": "Dr Yassir Chaibi",
  "honorificPrefix": "Dr",
  "jobTitle": "Dermatologue",
  "medicalSpecialty": "Dermatology",
  "availableLanguage": ["fr", "ar"],
  "url": SITE_URL + "/#docteur",
  "image": SITE_URL + "/public/docteur-chaibi.jpg",
  "telephone": "+212539320407",
  "worksFor": { "@id": CLINIC_ID },
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "39, avenue Prince Moulay Abdellah",
    "addressLocality": "Tanger",
    "postalCode": "90000",
    "addressCountry": "MA"
  }
};

export const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  "url": SITE_URL + "/",
  "name": "Dermatologue à Tanger – Dr Yassir Chaibi",
  "inLanguage": ["fr-MA", "ar-MA"],
  "publisher": { "@id": CLINIC_ID }
};

export const breadcrumb = (items) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": items.map((it, i) => ({
    "@type": "ListItem",
    "position": i + 1,
    "name": it.name,
    "item": SITE_URL + it.path
  }))
});

export const medicalWebPage = ({
  url, name, description, about, lastReviewed, sources = [],
  inLanguage = "fr-MA", breadcrumbItems = []
}) => ({
  "@context": "https://schema.org",
  "@type": "MedicalWebPage",
  "@id": url + "#webpage",
  "url": url,
  "name": name,
  "description": description,
  "inLanguage": inLanguage,
  "about": about,
  "lastReviewed": lastReviewed,
  "reviewedBy": { "@id": DOCTOR_ID },
  "author": { "@id": DOCTOR_ID },
  "publisher": { "@id": CLINIC_ID },
  "audience": {
    "@type": "PeopleAudience",
    "geographicArea": { "@type": "City", "name": "Tanger" },
    "healthCondition": about?.name
  },
  "citation": sources.map(s => ({ "@type": "CreativeWork", "name": s.name, "url": s.url })),
  "breadcrumb": breadcrumbItems.length ? breadcrumb(breadcrumbItems) : undefined
});

export const faqPage = (faqs) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": faqs.map(f => ({
    "@type": "Question",
    "name": f.q,
    "acceptedAnswer": { "@type": "Answer", "text": f.a }
  }))
});

export const renderScripts = (schemas) => schemas
  .filter(Boolean)
  .map(s => `<script type="application/ld+json">${JSON.stringify(s)}</script>`)
  .join("\n");
