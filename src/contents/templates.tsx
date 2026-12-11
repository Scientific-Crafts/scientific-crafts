"use client"
import SiteLayout from "@/components/layout"
import PaginationWithLinks from "@/components/pagination-with-links"
import { Button } from "@/components/ui/button"
import { useEffect, useMemo, useState } from "react"
import SearchField from "@/components/fields/search"
import type { SortType, Template, TemplateFilterName } from "@/lib/types"
import TemplatesList from "@/components/lists/templates"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { FilterX } from "lucide-react"
import SelectorField from "@/components/fields/selector"
import { GET_SORT_VALUES, TEMPLATE_FILTER_NAMES } from "@/lib/constants"
import { useTranslation } from "react-i18next"
import { useLocale } from "@/i18n/locale"

interface TemplatesMainContentProps {
     templates: Template[];
}

export default function TemplatesMainContent({
     templates,
}: TemplatesMainContentProps) {
     const router = useRouter()
     const pathname = usePathname()
     const searchParams = useSearchParams();
     const {locale} = useLocale()

     const allowedPageSizes = [4, 8, 16, 24];

     const requestedPageSize = Number(searchParams.get("pageSize"));
     const pageSize = allowedPageSizes.includes(requestedPageSize) ? requestedPageSize : 8;

     const query = searchParams.get("query") ?? "";
     const category = TEMPLATE_FILTER_NAMES.find(name => name === searchParams.get("category"));

     const sortType: SortType = searchParams.get("sort") === "oldest" ? "oldest" : "newest";

     const { visibleTemplates, categoryCounts, totalResults, allCount, currPage } = useMemo(() => {
          const normalizedQuery = query.trim().toLowerCase();

          const searchResults = templates.filter(item =>!normalizedQuery || item.title[locale].toLowerCase().includes(normalizedQuery));

          const filtered = searchResults.filter(item =>!category || item.categories.includes(category));

          const sorted = [...filtered].sort((a, b) =>sortType === "oldest" ? new Date(a.date).getTime() - new Date(b.date).getTime() : new Date(b.date).getTime() - new Date(a.date).getTime());

          const categoryCounts = Object.fromEntries(
               TEMPLATE_FILTER_NAMES.map(name => [
                    name,
                    searchResults.filter(item => item.categories.includes(name)).length,
               ])
          ) as Record<TemplateFilterName, number>;

          const totalResults = sorted.length;
          const totalPages = Math.max(1, Math.ceil(totalResults / pageSize));

          const currPage = Math.min(
               Math.max(Number(searchParams.get("page")) || 1, 1),
               totalPages
          );

          const start = (currPage - 1) * pageSize;

          return {
               visibleTemplates: sorted.slice(start, start + pageSize),
               categoryCounts,
               totalResults,
               allCount: searchResults.length,
               currPage,
          };
     }, [templates, query, category, sortType, pageSize, searchParams, locale]);
     const [input, setInput] = useState(query);
     const currFilter = category ?? "all";

     useEffect(() => {
          setInput(query);
     }, [query]);

     function handleSort(value: SortType) {
          const params = new URLSearchParams(window.location.search)
          params.set("page", "1")
          if (value === "newest") {
               params.delete("sort")
          } else {
               params.set("sort", value)
          }
          router.push(`${pathname}?${params.toString()}`, {
               scroll: false
          })
     }
     function handleSearch(value: string) {
          setInput(value);
          const params = new URLSearchParams(window.location.search);
          params.set("page", "1");
          if (value.trim()) {
               params.set("query", value.trim());
          } else {
               params.delete("query");
          }
          router.replace(`${pathname}?${params.toString()}`, {
               scroll: false
          });
     }
     function handleFilter(filter: "all" | TemplateFilterName) {
          const params = new URLSearchParams(window.location.search)
          params.set("page", "1")
          if (filter === "all") {
               params.delete("category")
          } else {
               params.set("category", filter)
          }
          router.push(`${pathname}?${params.toString()}`, {
               scroll: false
          })
     }
     function handleClearFilters() {
          setInput("");
          const params = new URLSearchParams(window.location.search)
          params.set("page", "1")
          params.delete("query")
          params.delete("category")
          router.replace(`${pathname}?${params.toString()}`, {
               scroll: false
          })
     }
     const isEmpty = input.trim() === "" && currFilter === "all";
     const {t: sortTxt} = useTranslation(undefined,{
          keyPrefix: "sort"
     })
     const {t} = useTranslation("content",{
          keyPrefix: "templates"
     });
     const {t: btnTxt} = useTranslation(undefined,{
          keyPrefix: "buttons"
     })
     return (
          <SiteLayout>
               <section className="w-full min-h-[60dvh] flex items-center justify-center bg-radial-[at_6%_4%] from-[#0069a8] via-background to-background px-4">
                    <div className="flex items-center justify-center flex-col gap-6 w-full max-w-360 text-center md:text-left">
                         <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl xl:text-5xl 2xl:text-6xl font-semibold">{t("title")}</h1>
                         <p className="text-base md:text-lg text-muted-foreground">{t("desc")}</p>
                         <div className="flex items-center gap-2 w-full">
                              <SearchField
                                   placeholder={t("search")}
                                   value={input}
                                   onChange={e => handleSearch(e.target.value)}
                                   groupClassName="bg-background/50"
                                   excludeClearButton
                              />
                              {!isEmpty && (
                                   <Button variant="destructive" size="icon" title={btnTxt("clear-filters")} onClick={handleClearFilters}>
                                        <FilterX/>
                                   </Button>
                              )}
                         </div>
                         <div className="flex items-center gap-2 flex-wrap">
                              <Button
                                   variant={currFilter === "all" ? "default" : "outline"}
                                   onClick={() => handleFilter("all")}
                                   className="flex-1"
                              >
                                   {t("all",{ total: allCount })}
                              </Button>
                              {TEMPLATE_FILTER_NAMES.map(key => {
                                   const filter = key as TemplateFilterName
                                   return (
                                        <Button
                                             key={filter}
                                             variant={currFilter === filter ? "default" : "outline"}
                                             onClick={() => handleFilter(filter)}
                                             className="flex-1"
                                        >
                                             {t(`filters.${key}`)} ({categoryCounts[filter]})
                                        </Button>
                                   )
                              })}
                         </div>
                    </div>
               </section>
               <section className="w-full py-4 px-8 flex justify-center items-center scroll-mt-10">
                    <div className="w-full max-w-360 space-y-4">
                         <SelectorField
                              placeholder={sortTxt("title.templates")}
                              value={sortType}
                              onChange={value => handleSort(value as SortType)}
                              items={GET_SORT_VALUES(sortTxt)}
                         />
                         <TemplatesList templates={visibleTemplates} />
                         <PaginationWithLinks
                              totalCount={totalResults}
                              pageSize={pageSize}
                              page={currPage}
                              navigationMode="router"
                              pageSizeSelectOptions={{
                                   pageSizeOptions: [4, 8, 16, 24]
                              }}
                         />
                    </div>
               </section>
          </SiteLayout>
     )
}