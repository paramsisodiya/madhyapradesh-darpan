import { useEffect, useRef, useState } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { ViewerCanvas } from "@/components/public/EPaperViewer/ViewerCanvas";
import { ViewerToolbar } from "@/components/public/EPaperViewer/ViewerToolbar";
import { Loader } from "@/components/shared/Loader";
import { Button } from "@/components/ui/button";
import { useActiveCities, useEditionByCityDate } from "@/features/queries";
import { loadPdf, type PdfDocument, renderPage } from "@/lib/pdf";
import { useLang } from "@/lib/i18n";
import { formatShortDate } from "@/lib/format";

function titleCase(slug: string): string {
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export const Route = createFileRoute("/_public/epaper/$city/$date/$page")({
  head: ({ params }) => {
    const city = titleCase(params.city);
    const title = `${city} Edition — ${params.date} | Madhya Pradesh Darpan`;
    return {
      meta: [
        { title },
        {
          name: "description",
          content: `${city} ई-पेपर संस्करण ${params.date} — मध्य प्रदेश दर्पण पर ऑनलाइन पढ़ें।`,
        },
        { property: "og:title", content: title },
        { property: "og:type", content: "article" },
        {
          property: "og:url",
          content: `/epaper/${params.city}/${params.date}/${params.page}`,
        },
      ],
      links: [
        {
          rel: "canonical",
          href: `/epaper/${params.city}/${params.date}/${params.page}`,
        },
      ],
    };
  },
  component: ViewerPage,
});

function ViewerPage() {
  const { city, date, page } = Route.useParams();
  const { t, lang } = useLang();
  const navigate = useNavigate();
  const { data: cities } = useActiveCities();
  const { data: edition, isLoading, isError } = useEditionByCityDate(city, date);

  const [doc, setDoc] = useState<PdfDocument | null>(null);
  const [pdfError, setPdfError] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [rendering, setRendering] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  const pageCount = edition?.page_count ?? 1;
  const pageNum = Math.min(Math.max(1, Number(page) || 1), pageCount);

  // Load the PDF document when the edition resolves.
  useEffect(() => {
    if (!edition?.pdf_url) return;
    let cancelled = false;
    setDoc(null);
    setPdfError(false);
    loadPdf(edition.pdf_url)
      .then((d) => {
        if (!cancelled) setDoc(d);
      })
      .catch(() => {
        if (!cancelled) setPdfError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [edition?.pdf_url]);

  const goToPage = (p: number) => {
    const clamped = Math.min(Math.max(1, p), pageCount);
    navigate({
      to: "/epaper/$city/$date/$page",
      params: { city, date, page: String(clamped) },
    });
    setZoom(1);
  };

  const changeCity = (slug: string) => {
    navigate({ to: "/epaper/$city/$date/$page", params: { city: slug, date, page: "1" } });
  };

  // Keyboard navigation.
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") goToPage(pageNum + 1);
      if (e.key === "ArrowLeft") goToPage(pageNum - 1);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageNum, pageCount, city, date]);

  const handleFullscreen = () => {
    const el = wrapRef.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else el.requestFullscreen?.();
  };

  const downloadJpg = async () => {
    if (!doc) return;
    const canvas = document.createElement("canvas");
    await renderPage(doc, pageNum, canvas, 2);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${city}-${date}-page-${pageNum}.jpg`;
      a.click();
      URL.revokeObjectURL(url);
    }, "image/jpeg", 0.92);
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16">
        <Loader label={t("ई-पेपर लोड हो रहा है…", "Loading edition…")} />
      </div>
    );
  }

  if (isError || !edition) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-foreground">
          {t("ई-पेपर नहीं मिला", "Edition not found")}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {t(
            "इस शहर और तारीख़ के लिए कोई प्रकाशित ई-पेपर उपलब्ध नहीं है।",
            "No published edition is available for this city and date.",
          )}
        </p>
        <Button asChild className="mt-6 gap-1.5">
          <Link to="/">
            <ArrowLeft className="h-4 w-4" />
            {t("होम पर जाएँ", "Go Home")}
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-3 py-4 md:px-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-lg font-bold text-foreground md:text-xl">
            {edition.label || `${edition.city_name_en} ${t("ई-पेपर", "Edition")}`}
          </h1>
          <p className="text-sm text-muted-foreground">
            {formatShortDate(edition.edition_date, lang)} · {t("पृष्ठ", "Page")} {pageNum}/
            {pageCount}
          </p>
        </div>
        <Button asChild variant="ghost" size="sm" className="gap-1.5">
          <Link to="/">
            <ArrowLeft className="h-4 w-4" />
            {t("वापस", "Back")}
          </Link>
        </Button>
      </div>

      <ViewerToolbar
        edition={edition}
        cities={cities}
        pageNum={pageNum}
        zoom={zoom}
        onPrev={() => goToPage(pageNum - 1)}
        onNext={() => goToPage(pageNum + 1)}
        onGoToPage={goToPage}
        onZoomIn={() => setZoom((z) => Math.min(4, z + 0.25))}
        onZoomOut={() => setZoom((z) => Math.max(0.5, z - 0.25))}
        onZoomReset={() => setZoom(1)}
        onDownloadJpg={downloadJpg}
        onFullscreen={handleFullscreen}
        onChangeCity={changeCity}
      />

      <div ref={wrapRef} className="mt-3 bg-background">
        {pdfError ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-border py-20 text-center">
            <p className="text-sm text-muted-foreground">
              {t(
                "यह ई-पेपर लोड नहीं हो सका। कृपया पुनः प्रयास करें।",
                "This edition couldn't be loaded. Please try again.",
              )}
            </p>
            <Button variant="outline" onClick={() => window.location.reload()}>
              {t("पुनः प्रयास करें", "Retry")}
            </Button>
          </div>
        ) : (
          <ViewerCanvas
            doc={doc}
            pageNum={pageNum}
            zoom={zoom}
            rendering={rendering}
            setRendering={setRendering}
            onPrev={() => goToPage(pageNum - 1)}
            onNext={() => goToPage(pageNum + 1)}
            onZoomDelta={(d) => setZoom((z) => Math.min(4, Math.max(0.5, z + d)))}
          />
        )}
      </div>
    </div>
  );
}
