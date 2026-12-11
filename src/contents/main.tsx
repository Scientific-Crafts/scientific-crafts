"use client"
import SiteLayout from "@/components/layout";
import AboutSection from "@/section/about";
import ExperimentsSection from "@/section/experiments";
import HeroSection from "@/section/hero";
import TemplatesSection from "@/section/templates";
import type { Template } from "@/lib/types";
import type { ExperimentMetadata } from "@/lib/types/experiment";
import { useLocale } from "@/i18n/locale";
import { defaultLocale } from "@/i18n/config";
import { LangCodeType } from "@/i18n/types";

interface MainContentProps{
     templates: Template[],
     experiments: Record<LangCodeType, ExperimentMetadata[]>
}
export default function MainContent({templates, experiments}: MainContentProps){
     const {locale} = useLocale()
     const visibleExperiments = experiments[locale] ?? experiments[defaultLocale];
     return (
          <SiteLayout>
               <HeroSection/>
               <AboutSection/>
               <ExperimentsSection experiments={visibleExperiments}/>
               <TemplatesSection templates={templates}/>
          </SiteLayout>
     )
}