import MainContent from "@/contents/main";
import { getAllExperiments } from "@/lib/helpers/experiments";
import { getAllTemplates } from "@/lib/helpers";
import { getLocale } from "@/i18n/get-locale";

export default async function Home() {
  const {locale} = await getLocale()
  const [templates, experiments] = await Promise.all([
    getAllTemplates(),
    getAllExperiments(locale)
  ])
  return (
    <MainContent
      templates={templates}
      experiments={experiments.slice(0,8)}
    />
  );
}
