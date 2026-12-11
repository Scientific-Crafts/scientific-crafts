import { TFunction } from "i18next"
import * as z from "zod"

export const getSearchSchema = (t: TFunction<"content","search.validation">) => z.object({
     query: z.string().min(2,t("too-short")).max(200,t("too-long")).trim()
})