"use client"
import { CircleFlag } from 'react-circle-flags'
import { useState } from "react";
import { languages } from "@/i18n/config";
import { LangCodeType } from "@/i18n/types";
import { cn } from "@/lib/utils";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./ui/dropdown-menu";
import { Button } from "./ui/button";
import { ChevronDown } from "lucide-react";
import { useTranslation } from 'react-i18next';
import { useLocale } from '@/i18n/locale';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

export default function LanguageSwitcher(){
     const router = useRouter()
     const pathName = usePathname()
     const searchParams = useSearchParams();
     const {t, i18n} = useTranslation("main",{
          keyPrefix: "site"
     });
     const {locale} = useLocale();
     const currLang = languages.find(val=>val.code===locale)
     const [isOpen, setIsOpen] = useState(false)
     const onValueChange = async (value: LangCodeType) => {
          const segments = pathName.split("/").filter(Boolean);
          const currentRouteLocale = languages.find(
               lang => lang.code === segments[0]
          );
          await i18n.changeLanguage(value);
          if (currentRouteLocale) {
               segments[0] = value;
               const query = searchParams.toString();
               const nextPath = `/${segments.join("/")}`;
               router.replace(query ? `${nextPath}?${query}` : nextPath, {
                    scroll: false
               });
          }
     };
     return (
          <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
               <DropdownMenuTrigger asChild>
                    <Button variant="outline" title={t("lang-switcher-label")}>
                         <CircleFlag countryCode={currLang?.countryCode ?? "us"} className="size-4"/>
                         <span className='md:sr-only'>{currLang?.label ?? "English"}</span>
                         <ChevronDown className={cn(isOpen && "rotate-180","transition-all")}/>
                    </Button>
               </DropdownMenuTrigger>
               <DropdownMenuContent>
                    {languages.map(lang=>(
                         <DropdownMenuItem key={lang.code} onClick={()=>onValueChange(lang.code)}>
                              <CircleFlag countryCode={lang.countryCode} className="size-4"/>
                              {lang.label}
                         </DropdownMenuItem>
                    ))}
               </DropdownMenuContent>
          </DropdownMenu>
     )
}