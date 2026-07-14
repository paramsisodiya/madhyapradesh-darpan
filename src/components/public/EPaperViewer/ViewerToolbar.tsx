import {
  ChevronLeft,
  ChevronRight,
  Download,
  ImageDown,
  Maximize,
  MoreVertical,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { Edition, City } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLang } from "@/lib/i18n";

interface ViewerToolbarProps {
  edition: Edition;
  cities: City[] | undefined;
  pageNum: number;
  zoom: number;
  onPrev: () => void;
  onNext: () => void;
  onGoToPage: (p: number) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomReset: () => void;
  onDownloadJpg: () => void;
  onFullscreen: () => void;
  onChangeCity: (slug: string) => void;
}

export function ViewerToolbar(props: ViewerToolbarProps) {
  const { t } = useLang();
  const { edition, cities, pageNum, zoom } = props;
  const pages = Array.from({ length: edition.page_count }, (_, i) => i + 1);

  return (
    <div className="sticky top-0 z-20 flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-2 shadow-[var(--shadow-card)]">
      {/* Prev */}
      <Button
        variant="outline"
        size="icon"
        onClick={props.onPrev}
        disabled={pageNum <= 1}
        aria-label={t("पिछला पृष्ठ", "Previous page")}
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>

      {/* Page jump */}
      <Select value={String(pageNum)} onValueChange={(v) => props.onGoToPage(Number(v))}>
        <SelectTrigger className="h-9 w-[110px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {pages.map((p) => (
            <SelectItem key={p} value={String(p)}>
              {t("पृष्ठ", "Page")} {p}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <span className="hidden text-sm text-muted-foreground sm:inline">
        / {edition.page_count}
      </span>

      {/* Next */}
      <Button
        variant="outline"
        size="icon"
        onClick={props.onNext}
        disabled={pageNum >= edition.page_count}
        aria-label={t("अगला पृष्ठ", "Next page")}
      >
        <ChevronRight className="h-4 w-4" />
      </Button>

      {/* City selector (desktop) */}
      <div className="hidden md:block">
        <Select value={edition.city_slug} onValueChange={props.onChangeCity}>
          <SelectTrigger className="h-9 w-[150px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {cities?.map((c) => (
              <SelectItem key={c.id} value={c.slug}>
                {t(c.name_hi, c.name_en)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Zoom cluster */}
      <div className="ml-auto flex items-center gap-1">
        <Button variant="outline" size="icon" onClick={props.onZoomOut} aria-label={t("ज़ूम आउट", "Zoom out")}>
          <ZoomOut className="h-4 w-4" />
        </Button>
        <button
          onClick={props.onZoomReset}
          className="min-w-[54px] rounded-md px-1 text-sm font-medium tabular-nums text-foreground hover:bg-secondary"
          aria-label={t("ज़ूम रीसेट", "Reset zoom")}
        >
          {Math.round(zoom * 100)}%
        </button>
        <Button variant="outline" size="icon" onClick={props.onZoomIn} aria-label={t("ज़ूम इन", "Zoom in")}>
          <ZoomIn className="h-4 w-4" />
        </Button>
      </div>

      {/* Download PDF (desktop) */}
      <Button asChild variant="outline" size="sm" className="hidden gap-1.5 sm:inline-flex">
        <a href={edition.pdf_url} download target="_blank" rel="noopener noreferrer">
          <Download className="h-4 w-4" />
          PDF
        </a>
      </Button>

      {/* Overflow menu (all extra actions, esp. mobile) */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon" aria-label={t("अधिक", "More")}>
            <MoreVertical className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem asChild>
            <a href={edition.pdf_url} download target="_blank" rel="noopener noreferrer">
              <Download className="mr-2 h-4 w-4" />
              {t("PDF डाउनलोड करें", "Download PDF")}
            </a>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={props.onDownloadJpg}>
            <ImageDown className="mr-2 h-4 w-4" />
            {t("यह पृष्ठ JPG में", "Download page (JPG)")}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={props.onFullscreen}>
            <Maximize className="mr-2 h-4 w-4" />
            {t("फ़ुल स्क्रीन", "Fullscreen")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
