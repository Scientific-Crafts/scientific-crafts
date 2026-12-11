import { TooltipProvider } from "@/components/ui/tooltip";
import SingleExperimentContent from "@/contents/single-experiment";
import { getLocale } from "@/i18n/get-locale";
import { getServerTranslation } from "@/i18n/server";
import { KEYWORDS } from "@/lib/constants/keywords";
import { getAllSlugs, getExperimentBySlug, getRelatedExperiments } from "@/lib/helpers/experiments";
import { absoluteURL, createMetaAlternates } from "@/lib/utils";
import { Metadata } from "next";
import { notFound } from "next/navigation";

interface SingleExperimentPageProps{
  params: Promise<{slug: string}>
}

export const generateStaticParams = async () => {
     const {locale} = await getLocale()
     const allSlugs = await getAllSlugs(locale,50);
     return allSlugs.map(slug => ({slug}))
}

export const generateMetadata = async({params}: SingleExperimentPageProps): Promise<Metadata> => {
     const {slug} = await params;
     const {locale} = await getLocale()
     const currExperiment = await getExperimentBySlug(locale,slug);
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
               url: absoluteURL(`/experiments/${slug}`),
               siteName: t("short"),
               type: "article",
               images: {
                    url: absoluteURL(`/api/og?${ogSearchParams.toString()}`),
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
          alternates: createMetaAlternates(`/experiments/${slug}`)
     }
}

export default async function SingleExperimentPage({params}: SingleExperimentPageProps){
     const {slug} = await params;
     const {locale} = await getLocale()
     const currExperiment = await getExperimentBySlug(locale,slug);
     if(!currExperiment) notFound();
     const relatedExperiments = await getRelatedExperiments(locale,slug, currExperiment.tags)
     return (
          <TooltipProvider>
               <SingleExperimentContent
                    experiment={currExperiment}
                    related={relatedExperiments}
                    slug={slug}
               />
          </TooltipProvider>
     )
}