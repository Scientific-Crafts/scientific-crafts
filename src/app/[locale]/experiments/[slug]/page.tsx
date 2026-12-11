import { TooltipProvider } from "@/components/ui/tooltip";
import SingleExperimentContent from "@/contents/single-experiment";
import { defaultLocale, locales } from "@/i18n/config";
import { getServerTranslation } from "@/i18n/server";
import { LangCodeType } from "@/i18n/types";
import { KEYWORDS } from "@/lib/constants/keywords";
import { getAllSlugs, getExperimentBySlug, getRelatedExperiments } from "@/lib/helpers/experiments";
import { absoluteURL, createMetaAlternates } from "@/lib/utils";
import { Metadata } from "next";
import { notFound } from "next/navigation";

interface SingleExperimentPageProps{
  params: Promise<{slug: string, locale: string}>
}


export async function generateStaticParams() {
     const results = await Promise.all(
          locales.map(async locale => {
               const slugs = await getAllSlugs(locale);
               return slugs.map(slug => ({ locale, slug }));
          })
     );
     return results.flat();
}

export const generateMetadata = async({params}: SingleExperimentPageProps): Promise<Metadata> => {
     const {slug, locale} = await params;
     const currExperiment = await getExperimentBySlug(locale as LangCodeType,slug);
     if(!currExperiment) return notFound();
     const ogSearchParams = new URLSearchParams({
          title: currExperiment.title,
          thumbnail: currExperiment.thumbnail,
          date: currExperiment.date
     })
     const {t} = await getServerTranslation("main","site.title")
     return {
          title: currExperiment.title,
          description: currExperiment.description,
          keywords: [...currExperiment.tags, ...KEYWORDS],
          authors: [
               {
                    name: "Arsen G.",
                    url: "https://arsen-2005.github.io"
               }
          ],
          openGraph: {
               title: currExperiment.title,
               description: currExperiment.description,
               url: absoluteURL(`/${locale}/experiments/${slug}`),
               siteName: t("short"),
               type: "article",
               images: {
                    url: absoluteURL("/og-image.png"),
                    width: 1200,
                    height: 630
               }
          },
          twitter: {
               title: currExperiment.title,
               description: currExperiment.description,
               card: "summary_large_image",
               images: [{
                    url: absoluteURL(`/api/og?${ogSearchParams.toString()}`),
                    width: 1200,
                    height: 630
               }]
          },
          alternates: {
               ...createMetaAlternates(`/${locale}/experiments/${slug}`),
               languages: {
                    "x-default": absoluteURL(`/${defaultLocale}/experiments/${slug}`),
                    ...Object.fromEntries(locales.map(locale=>[
                         locale,
                         absoluteURL(`/${locale}/experiments/${slug}`)
                    ]))
               }
          },
     }
}

export default async function SingleExperimentPage({
     params,
}: {
     params: Promise<{ locale: LangCodeType; slug: string }>;
}) {
     const { locale, slug } = await params;
     const experiment = await getExperimentBySlug(locale, slug);
     if (!experiment) notFound();
     const related = await getRelatedExperiments(locale,slug,experiment.tags);
     return (
          <TooltipProvider>
               <SingleExperimentContent
                    experiment={experiment}
                    related={related}
                    slug={slug}
               />
          </TooltipProvider>
     );
}