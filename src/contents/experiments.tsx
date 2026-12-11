"use client"
import SearchField from "@/components/fields/search";
import SelectorField from "@/components/fields/selector";
import SiteLayout from "@/components/layout";
import ExperimentsList from "@/components/lists/experiments";
import PaginationWithLinks from "@/components/pagination-with-links";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useLocale } from "@/i18n/locale";
import { GET_DEFAULT_VALUE, DIFFICULTIES, DURATIONS, GET_SORT_VALUES, EXPERIMENT_FILTER_NAMES } from "@/lib/constants";
import { getSearchSchema } from "@/lib/schemas";
import type { SearchPageMode, SearchType, SortType, ExperimentFilterName, ExperimentDifficulty, ExperimentDuration } from "@/lib/types";
import type { ExperimentMetadata } from "@/lib/types/experiment";
import { zodResolver } from "@hookform/resolvers/zod";
import { FilterX, Search, ShieldCheck } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useMemo, useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

interface ExperimentsMainContentProps {
     experiments: ExperimentMetadata[];
     initialQuery?: string;
     mode?: SearchPageMode;
}
export default function ExperimentsMainContent({
     experiments,
     initialQuery,
     mode="search-page"
}: ExperimentsMainContentProps){
     const router = useRouter()
     const pathname = usePathname()
     const searchParams = useSearchParams();

     const allowedPageSizes = [4, 8, 16, 24, 32, 48];
     const requestedPageSize = Number(searchParams.get("pageSize"));
     const pageSize = allowedPageSizes.includes(requestedPageSize) ? requestedPageSize : 8;
     const query = searchParams.get("query") ?? "";
     const requestedCategory = searchParams.get("category");

     const category = EXPERIMENT_FILTER_NAMES.find(name => name === requestedCategory);
     const requestedDifficulty = searchParams.get("difficulty");
     const selectedDifficulty = DIFFICULTIES.find(value => value === requestedDifficulty);
     const requestedDuration = searchParams.get("duration");
     const selectedDuration = DURATIONS.find(value => value === requestedDuration);
     const selectedSelfGuided = searchParams.get("selfGuided") === "true";
     const selectedSort: SortType =searchParams.get("sort") === "oldest" ? "oldest" : "newest";

     const { visibleExperiments, totalResults, allCount, categoryCounts, currPage } = useMemo(() => {
          const normalizedQuery = query.trim().toLowerCase();
          const tag = initialQuery?.trim().toLowerCase() ?? "";
          const searchResults = experiments.filter(item =>
          mode === "search-template"
               ? item.tags.includes(tag)
               : !normalizedQuery ||
               item.title.toLowerCase().includes(normalizedQuery)
          );
          const filtered = searchResults.filter(item =>
               (!category || item.categories.includes(category)) &&
               (!selectedDifficulty || item.difficulty === selectedDifficulty) &&
               (!selectedDuration || item.duration === selectedDuration) &&
               (!selectedSelfGuided || item.selfGuided)
          );
          const sorted = [...filtered].sort((a, b) => selectedSort === "oldest" ? new Date(a.date).getTime() - new Date(b.date).getTime() : new Date(b.date).getTime() - new Date(a.date).getTime());

          const categoryCounts = Object.fromEntries(
               EXPERIMENT_FILTER_NAMES.map(name => [
                    name,
                    searchResults.filter(item => item.categories.includes(name)).length,
               ])
          ) as Record<ExperimentFilterName, number>;
          const totalResults = sorted.length;
          const totalPages = Math.max(1, Math.ceil(totalResults / pageSize));
          const currPage = Math.min(
               Math.max(Number(searchParams.get("page")) || 1, 1),
               totalPages
          );
          const start = (currPage - 1) * pageSize;
          return {
               visibleExperiments: sorted.slice(start, start + pageSize),
               totalResults,
               allCount: searchResults.length,
               categoryCounts,
               currPage,
          };
     }, [experiments,query,initialQuery,mode,category,selectedDifficulty,selectedDuration,selectedSelfGuided,selectedSort,pageSize,searchParams ]);

     const [input, setInput] = useState(initialQuery ?? "")
     const currFilter = category ?? "all"
     const difficulty = selectedDifficulty ?? ""
     const duration = selectedDuration ?? ""
     const selfGuided = selectedSelfGuided
     const sortType = selectedSort

     const {t: validationTxt} = useTranslation("content",{
          keyPrefix: "search.validation"
     })

     useEffect(() => {
          setInput(mode === "search-template"? initialQuery ?? "": query);
     }, [query, initialQuery, mode]);

     const form = useForm<SearchType>({
          resolver: zodResolver(getSearchSchema(validationTxt)),
          defaultValues: {
               query: initialQuery || ""
          },
          mode: "onChange"
     })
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
     function handleFilter(filter: "all" | ExperimentFilterName) {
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
     function handleDifficulty(value: ExperimentDifficulty | "") {
          const params = new URLSearchParams(window.location.search)
          params.set("page", "1")
          if(value!=="") {
               params.set("difficulty", value)
          } else {
               params.delete("difficulty")
          }
          router.push(`${pathname}?${params.toString()}`, {
               scroll: false
          })
     }
     function handleDuration(value: ExperimentDuration | "") {
          const params = new URLSearchParams(window.location.search)
          params.set("page", "1")
          if(value!=="") {
               params.set("duration", value)
          } else {
               params.delete("duration")
          }
          router.push(`${pathname}?${params.toString()}`, {
               scroll: false
          })
     }
     function handleSelfGuided(value: boolean) {
          const params = new URLSearchParams(window.location.search)
          params.set("page", "1")
          if (value) {
               params.set("selfGuided", "true")
          } else {
               params.delete("selfGuided")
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
          params.delete("difficulty")
          params.delete("duration")
          params.delete("selfGuided")
          router.replace(`${pathname}?${params.toString()}`, {
               scroll: false
          })
     }
     const {locale} = useLocale()
     const onSubmit = ({query}: SearchType) => {
          router.push(`/${locale}/search/${encodeURIComponent(query.trim())}`);
     }
     const isEmpty = input.trim() === "" && currFilter === "all" && !difficulty && !duration && !selfGuided;
     const {t} = useTranslation("content",{
          keyPrefix: "experiments"
     })
     const {t: sortTxt} = useTranslation(undefined,{
          keyPrefix: "sort"
     })
     const {t: searchTxt} = useTranslation("content",{
          keyPrefix: "search"
     });
     const {t: btnTxt} = useTranslation(undefined,{
          keyPrefix: "buttons"
     })
     return (
          <SiteLayout>
               <section className="w-full min-h-[64dvh] flex items-center justify-center bg-radial-[at_6%_4%] from-[#0069a8] via-background to-background px-4">
                    <div className="flex items-center justify-center flex-col gap-6 w-full max-w-360 text-center md:text-left">
                         <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl xl:text-5xl 2xl:text-6xl font-semibold">{t("title")}</h1>
                         <p className="text-base md:text-lg text-muted-foreground">
                              {mode==="search-page" ? t("desc") : searchTxt("desc",{
                                   query: initialQuery ?? "",
                                   total: totalResults
                              })}
                         </p>
                         {mode==="search-template" ? (
                              <form onSubmit={form.handleSubmit(onSubmit)} className="w-full">
                                   <ButtonGroup className="w-full">
                                        <Controller
                                             control={form.control}
                                             name="query"
                                             render={({field})=>(
                                                  <SearchField
                                                       {...field}
                                                       placeholder={t("search")}
                                                       onClearSearch={()=>form.reset()}
                                                       groupClassName="bg-background/50"
                                                  />
                                             )}
                                        />
                                        <Button type="submit" disabled={!form.formState.isValid || form.formState.isSubmitting}>
                                             <Search />
                                             {btnTxt("search")}
                                        </Button>
                                   </ButtonGroup>
                              </form>
                         ) : (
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
                         )}
                         <div className="flex items-center gap-2 flex-wrap">
                              <Button
                                   variant={currFilter === "all" ? "default" : "outline"}
                                   onClick={() => handleFilter("all")}
                                   className="flex-1"
                              >
                                   {t("all.with-count",{
                                        total: allCount
                                   })}
                              </Button>
                              {EXPERIMENT_FILTER_NAMES.map(key => {
                                   const filter = key as ExperimentFilterName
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
               <section className="w-full py-4 px-8 flex justify-center items-center flex-col gap-4 scroll-mt-10">
                    <div className="w-full max-w-360 space-y-4">
                         <div className="flex items-center justify-center md:justify-between flex-col md:flex-row gap-2 flex-wrap">
                              <div className="flex items-center gap-2 flex-wrap">
                                   <SelectorField
                                        placeholder={t("difficulties.title")}
                                        value={difficulty}
                                        onChange={val=>handleDifficulty(val as ExperimentDifficulty)}
                                        items={[
                                             GET_DEFAULT_VALUE(t),
                                             ...DIFFICULTIES.map(key=>({
                                                  value: key,
                                                  label: t(`difficulties.${key}`)
                                             }))
                                        ]}
                                   />
                                   <SelectorField
                                        placeholder={t("duration.title")}
                                        value={duration}
                                        onChange={val=>handleDuration(val as ExperimentDuration)}
                                        items={[
                                             GET_DEFAULT_VALUE(t),
                                             ...DURATIONS.map(key=>({
                                                  value: key,
                                                  label: t(`duration.${key}`)
                                             }))
                                        ]}
                                   />
                                   <div className="rounded-md shadow-xs border bg-background p-2 flex justify-between items-center dark:bg-input/30 dark:hover:bg-input/50 border-input aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 gap-4">
                                        <div className="flex items-center gap-2">
                                             <ShieldCheck className="text-emerald-500 dark:text-emerald-400 size-4.5"/> 
                                             <Label htmlFor="self-guided">{t("safety.title")}</Label>
                                        </div>
                                        <Switch
                                             id="self-guided"
                                             checked={selfGuided}
                                             onCheckedChange={handleSelfGuided}
                                        />
                                   </div>
                              </div>
                              <SelectorField
                                   placeholder={sortTxt("title.experiments")}
                                   value={sortType}
                                   onChange={value => handleSort(value as SortType)}
                                   items={GET_SORT_VALUES(sortTxt)}
                                   className="max-w-xs"
                              />
                         </div>
                         <ExperimentsList experiments={visibleExperiments}/>
                         <PaginationWithLinks
                              totalCount={totalResults}
                              pageSize={pageSize}
                              page={currPage}
                              navigationMode="router"
                              pageSizeSelectOptions={{
                                   pageSizeOptions: [4,8,16,24,32,48]
                              }}
                         />
                    </div>
               </section>
          </SiteLayout>
     )
}