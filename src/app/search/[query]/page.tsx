import { Suspense } from "react";
import type { Metadata } from "next";
import ExperimentsMainContent from "@/contents/experiments";
import { getLocale } from "@/i18n/get-locale";
import { getServerTranslation } from "@/i18n/server";
import { getAllExperiments, getAllTags } from "@/lib/helpers/experiments";
import { createMetaAlternates } from "@/lib/utils";

interface Props {
     params: Promise<{ query: string }>;
}

export async function generateStaticParams() {
     const { locale } = await getLocale();
     const tags = await getAllTags(locale, 20);
     return tags.map(query => ({ query }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
     const { query } = await params;
     const tag = decodeURIComponent(query).trim().toLowerCase();
     const { locale } = await getLocale();
     const experiments = await getAllExperiments(locale);
     const total = experiments.filter(item => item.tags.includes(tag)).length;
     const { t } = await getServerTranslation("content", "search");
     return {
          title: t("title", {
               query: tag,
               total,
               year: new Date().getFullYear(),
          }),
          description: t("desc", { query: tag, total }),
          alternates: createMetaAlternates(`/search/${query}`),
     };
}

export default async function ExperimentSearch({ params }: Props) {
     const { query } = await params;
     const { locale } = await getLocale();
     const experiments = await getAllExperiments(locale);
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