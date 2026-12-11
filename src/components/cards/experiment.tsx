"use client"
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import Image from "next/image";
import { Card, CardHeader, CardAction, CardTitle, CardDescription, CardFooter } from "../ui/card";
import type { ExperimentMetadata } from "@/lib/types/experiment";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { useLocale } from "@/i18n/locale";

interface ExperimentCardProps{
     data: ExperimentMetadata
}
export default function ExperimentCard({data}: ExperimentCardProps){
     const {locale} = useLocale()
     const {t: btnTxt} = useTranslation(undefined,{
          keyPrefix: "buttons"
     })
     const {t} = useTranslation("content",{
          keyPrefix: "experiments.filters"
     })
     return (
          <Card className="relative mx-auto w-full max-w-sm pt-0">
               <Image
                    src={data.thumbnail}
                    alt={data.slug}
                    className="aspect-video w-full object-cover"
                    width={1280}
                    height={720}
               />
               <CardHeader>
                    <CardAction>
                         <Badge variant="secondary">{t(data.categories[0])}</Badge>
                    </CardAction>
                    <CardTitle>{data.title}</CardTitle>
                    <CardDescription className="line-clamp-3">{data.description}</CardDescription>
               </CardHeader>
               <CardFooter>
                    <Button className="w-full" asChild>
                         <Link href={`/${locale}/experiments/${data.slug}`}>
                              {btnTxt("learn-more")}
                         </Link>
                    </Button>
               </CardFooter>
          </Card>
     )
}