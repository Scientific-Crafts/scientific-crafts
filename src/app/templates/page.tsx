import { Suspense } from "react";
import type { Metadata } from "next";
import TemplatesMainContent from "@/contents/templates";
import { getAllTemplates } from "@/lib/helpers";
import { createMetaAlternates } from "@/lib/utils";
import { getServerTranslation } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
     const { t } = await getServerTranslation("content", "templates");
     return {
          title: t("title"),
          description: t("desc"),
          alternates: createMetaAlternates("/templates"),
     };
}

export default async function TemplatesMainPage() {
     const templates = await getAllTemplates();
     return (
          <Suspense fallback={null}>
               <TemplatesMainContent templates={templates} />
          </Suspense>
     );
}