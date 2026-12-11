import { Suspense } from "react";
import type { Metadata } from "next";
import ExperimentsMainContent from "@/contents/experiments";
import { getServerTranslation } from "@/i18n/server";
import { getAllExperiments, getAllTags } from "@/lib/helpers/experiments";
import { absoluteURL, createMetaAlternates } from "@/lib/utils";
import { defaultLocale, locales } from "@/i18n/config";
import { LangCodeType } from "@/i18n/types";

interface Props {
     params: Promise<{ query: string, locale: string }>;
}

export async function generateStaticParams() {
     const results = await Promise.all(
          locales.map(async locale => {
               const tags = await getAllTags(locale, 20);
               return tags.map(query => ({ query }));
          })
     );
     return results.flat();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
     const { query, locale } = await params;
     const tag = decodeURIComponent(query).trim().toLowerCase();
     const experiments = await getAllExperiments(locale as LangCodeType);
     const total = experiments.filter(item => item.tags.includes(tag)).length;
     const { t } = await getServerTranslation("content", "search");
     return {
          title: t("title", {
               query: tag,
               total,
               year: new Date().getFullYear(),
          }),
          description: t("desc", { query: tag, total }),
          alternates: {
               ...createMetaAlternates(`/${locale}/search/${query}`),
               languages: {
                    "x-default": absoluteURL(`/${defaultLocale}/search/${query}`),
                    ...Object.fromEntries(locales.map(locale=>[
                         locale,
                         absoluteURL(`/${locale}/search/${query}`)
                    ]))
               }
          },
     };
}

export default async function ExperimentSearch({ params }: Props) {
     const { query, locale } = await params;
     const experiments = await getAllExperiments(locale as LangCodeType);
     return (
          <Suspense fallback={null}>
               <ExperimentsMainContent
                    experiments={experiments}
                    initialQuery={decodeURIComponent(query).trim().toLowerCase()}
                    mode="search-template"
               />
          </Suspense>
     );
}