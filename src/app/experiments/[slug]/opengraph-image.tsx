
/* eslint-disable @next/next/no-img-element */
import { ImageResponse } from "next/og";
import { getAllExperiments, getAllSlugs } from "@/lib/helpers/experiments";
import { absoluteURL } from "@/lib/utils";
import { notFound } from "next/navigation";
import { getLocale } from "@/i18n/get-locale";
import { readFile } from "node:fs/promises";

export const alt = "Scientific Crafts Experiment";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export const generateStaticParams = async () => {
  const {locale} = await getLocale()
  const allSlugs = await getAllSlugs(locale,50);
  return allSlugs.map(slug => ({slug}))
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const experiments = await getAllExperiments("hy");
  const experiment = experiments.find(item => item.slug === slug);

  if (!experiment) notFound();

  const { title, thumbnail, date } = experiment;

  const montserrat = await readFile(
    new URL("../../fonts/montserrat-arm.ttf", import.meta.url)
  );

  return new ImageResponse(
    <div tw="w-full h-full flex">
      <div
        style={{
          width: "60%",
          backgroundColor: "#090b0c",
          ...(thumbnail && {
            backgroundImage: `url(${absoluteURL(thumbnail)})`,
            backgroundRepeat: "no-repeat",
            backgroundPosition: "center",
            backgroundSize: "cover",
          }),
        }}
      />

      <div
        tw="flex px-6 py-8 justify-between items-center flex-col"
        style={{
          background: "linear-gradient(64deg, #090b0c 36%, #0069a8)",
          rowGap: "15px",
          color: "#fafafa",
          width: "40%",
        }}
      >
        <img
          src={absoluteURL("/icon.png")}
          alt="logo"
          width={100}
          height={100}
        />

        <div tw="text-[40px] font-semibold text-center">
          {title.length > 100 ? `${title.slice(0, 100)}...` : title}
        </div>

        <div
          tw="flex items-center justify-center text-xl"
          style={{ columnGap: "10px" }}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M8 2v4" />
            <path d="M16 2v4" />
            <rect width="18" height="18" x="3" y="4" rx="2" />
            <path d="M3 10h18" />
          </svg>

          {date}
        </div>
      </div>
    </div>,
    {
      ...size,
      fonts: [
        {
          name: "Montserrat",
          data: montserrat,
          style: "normal",
          weight: 500,
        },
      ],
    }
  );
}