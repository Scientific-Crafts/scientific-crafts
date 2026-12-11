import { Suspense } from "react";
import type { Metadata } from "next";
import ExperimentsMainContent from "@/contents/experiments";
import { getAllExperiments, getAllSlugs } from "@/lib/helpers/experiments";
import { createMetaAlternates } from "@/lib/utils";
import { getServerTranslation } from "@/i18n/server";
import { LangCodeType } from "@/i18n/types";
import { locales } from "@/i18n/config";

export async function generateMetadata(): Promise<Metadata> {
     const { t } = await getServerTranslation("content", "experiments");
     return {
          title: t("title"),
          description: t("desc"),
          alternates: createMetaAlternates("/experiments"),
     };
}

export async function generateStaticParams() {
     return locales.map(locale=>({locale}))
}
export default async function ExperimentsMainPage({params}: {params: Promise<{ locale: string; slug: string }>;}) {
     const { locale } = await params
     const experiments = await getAllExperiments(locale as LangCodeType);
     return (
          <Suspense fallback={null}>
               <ExperimentsMainContent experiments={experiments} />
          </Suspense>
     );
}