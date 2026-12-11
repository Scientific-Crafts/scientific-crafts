import MainContent from "@/contents/main";
import { getAllExperiments } from "@/lib/helpers/experiments";
import { getAllTemplates } from "@/lib/helpers";
import { locales } from "@/i18n/config";
import { LangCodeType } from "@/i18n/types";
import { ExperimentMetadata } from "@/lib/types/experiment";

export default async function Home() {
  const [templates, localizedExperiments] = await Promise.all([
    getAllTemplates(),
    Promise.all(
      locales.map(async locale => [
        locale,
        (await getAllExperiments(locale)).slice(0, 8)
      ] as const)
    )
  ]);
  const experiments = Object.fromEntries(localizedExperiments) as Record<LangCodeType, ExperimentMetadata[]>;
  return (
    <MainContent
      templates={templates}
      experiments={experiments}
    />
  );
}
