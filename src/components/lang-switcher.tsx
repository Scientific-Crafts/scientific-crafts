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

export default function LanguageSwitcher(){
     const {t, i18n} = useTranslation("main",{
          keyPrefix: "site"
     });
     const {locale} = useLocale();
     const currLang = languages.find(val=>val.code===locale)
     const [isOpen, setIsOpen] = useState(false)
     const onValueChange = (value: LangCodeType) => i18n.changeLanguage(value)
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