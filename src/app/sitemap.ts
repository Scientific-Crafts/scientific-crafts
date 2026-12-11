import experiment from "@/components/cards/experiment";
import { defaultLocale, locales } from "@/i18n/config";
import { getAllExperiments,  getAllTags } from "@/lib/helpers/experiments";
import { absoluteURL } from "@/lib/utils";
import { MetadataRoute } from "next";

export const dynamic = "force-static";

export default async function Sitemap(): Promise<MetadataRoute.Sitemap> {
     const [allTags, allExperiments] = await Promise.all([
          getAllTags(defaultLocale),
          getAllExperiments(defaultLocale)
     ]);
     const now = new Date()
     const experiments: MetadataRoute.Sitemap = allExperiments.map(experiment=>({
          url: absoluteURL(`/${defaultLocale}/experiments/${experiment.slug}`),
          lastModified: experiment.editDate ?? experiment.date,
          changeFrequency: "weekly",
          priority: 0.8,
          alternates: {
               languages: {
                    "x-default": absoluteURL(`/${defaultLocale}/experiments/${experiment.slug}`),
                    ...Object.fromEntries(locales.map(lang=>[
                         lang,
                         absoluteURL(`/${lang}/experiments/${experiment.slug}`)
                    ]))
               }
          }
     }))
     const searchPages = allTags.map(val=>({
          url: absoluteURL(`/${defaultLocale}/search/${encodeURIComponent(val)}`),
          lastModified: now.toISOString().slice(0, 10),
          changeFrequency: "weekly",
          priority: 0.7,
          alternates: {
               languages: {
                    "x-default": absoluteURL(`/${defaultLocale}/search/${encodeURIComponent(val)}`),
                    ...Object.fromEntries(locales.map(lang=>[
                         lang,
                         absoluteURL(`/${lang}/search/${encodeURIComponent(val)}`)
                    ]))
               }
          }
     })) as MetadataRoute.Sitemap
     return [
          {
               url: absoluteURL(),
               lastModified: "2026-09-14",
               changeFrequency: "yearly",
               priority: 1,
          },
          {
               url: absoluteURL("/experiments"),
               lastModified: "2026-09-13",
               changeFrequency: "weekly",
               priority: 0.8,
          },
          {
               url: absoluteURL("/templates"),
               lastModified: "2026-09-13",
               changeFrequency: "monthly",
               priority: 0.8,
          },
          ...experiments,
          ...searchPages
     ]
}