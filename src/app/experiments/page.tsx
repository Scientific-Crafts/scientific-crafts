import { Suspense } from "react";
import type { Metadata } from "next";
import ExperimentsMainContent from "@/contents/experiments";
import { getAllExperiments } from "@/lib/helpers/experiments";
import { createMetaAlternates } from "@/lib/utils";
import { getLocale } from "@/i18n/get-locale";
import { getServerTranslation } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
     const { t } = await getServerTranslation("content", "experiments");
     return {
          title: t("title"),
          description: t("desc"),
          alternates: createMetaAlternates("/experiments"),
     };
}

export default async function ExperimentsMainPage() {
     const { locale } = await getLocale();
     const experiments = await getAllExperiments(locale);
     return (
          <Suspense fallback={null}>
               <ExperimentsMainContent experiments={experiments} />
          </Suspense>
     );
}