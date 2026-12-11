import NotFoundContent from "@/contents/not-found";
import { getServerTranslation } from "@/i18n/server";
import { Metadata } from "next";

export const generateMetadata = async(): Promise<Metadata> => {
     const {t} = await getServerTranslation("main","not-found");
     return {
          title: t("title"),
          description: t("desc")
     }
}
export default function NotFound(){
     return (
          <NotFoundContent/>
     )
}