import type { MetadataRoute } from "next";
import { contractsData } from "@/data/seo/contracts";
import { clausesData } from "@/data/seo/clauses";
import { glossaryData } from "@/data/seo/glossary";
import { jurisdictionsData } from "@/data/seo/jurisdictions";
import { getAbsoluteUrl } from "@/lib/seo/metadata";

export default function sitemap(): MetadataRoute.Sitemap {
  // 1. Core static commercial & marketing pages
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: getAbsoluteUrl("/"),
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: getAbsoluteUrl("/security"),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: getAbsoluteUrl("/about"),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: getAbsoluteUrl("/contracts"),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: getAbsoluteUrl("/clauses"),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: getAbsoluteUrl("/glossary"),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: getAbsoluteUrl("/tools"),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: getAbsoluteUrl("/tools/nda-checker"),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: getAbsoluteUrl("/tools/clause-analyzer"),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: getAbsoluteUrl("/compare"),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: getAbsoluteUrl("/compare/legalgpt-vs-lawyers"),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: getAbsoluteUrl("/compare/legalgpt-vs-chatgpt"),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: getAbsoluteUrl("/jurisdictions"),
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: getAbsoluteUrl("/terms"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: getAbsoluteUrl("/privacy"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: getAbsoluteUrl("/disclaimer"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  // 2. Dynamic Contract Type Hub Pages
  const contractRoutes: MetadataRoute.Sitemap = contractsData.map((contract) => ({
    url: getAbsoluteUrl(`/contracts/${contract.slug}`),
    lastModified: contract.updatedAt,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  // 3. Dynamic Clause Intelligence Pages
  const clauseRoutes: MetadataRoute.Sitemap = clausesData.map((clause) => ({
    url: getAbsoluteUrl(`/clauses/${clause.slug}`),
    lastModified: clause.updatedAt,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  // 4. Dynamic Legal Glossary Term Pages
  const glossaryRoutes: MetadataRoute.Sitemap = glossaryData.map((term) => ({
    url: getAbsoluteUrl(`/glossary/${term.slug}`),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  // 5. Dynamic Jurisdiction SEO Hub Pages
  const jurisdictionRoutes: MetadataRoute.Sitemap = jurisdictionsData.map((jurisdiction) => ({
    url: getAbsoluteUrl(`/jurisdictions/${jurisdiction.slug}`),
    lastModified: jurisdiction.updatedAt,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [
    ...staticRoutes,
    ...contractRoutes,
    ...clauseRoutes,
    ...glossaryRoutes,
    ...jurisdictionRoutes,
  ];
}
