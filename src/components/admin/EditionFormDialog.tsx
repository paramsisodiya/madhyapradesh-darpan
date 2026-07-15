import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { FileUp, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createEdition, updateEdition } from "@/features/editions/api";
import { generateThumbnail } from "@/lib/pdf";
import { todayISO } from "@/lib/format";
import type { City, Edition, EditionStatus } from "@/types";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  cities: City[];
  edition?: Edition | null;
}

export function EditionFormDialog({ open, onOpenChange, cities, edition }: Props) {
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [cityId, setCityId] = useState("");
  const [date, setDate] = useState(todayISO());
  const [label, setLabel] = useState("");
  const [status, setStatus] = useState<EditionStatus>("published");
  const [file, setFile] = useState<File | null>(null);
  const [thumb, setThumb] = useState<{ blob: Blob; pageCount: number; preview: string } | null>(
    null,
  );
  const [processing, setProcessing] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (edition) {
      setCityId(edition.city_id);
      setDate(edition.edition_date);
      setLabel(edition.label ?? "");
      setStatus(edition.status);
    } else {
      setCityId(cities[0]?.id ?? "");
      setDate(todayISO());
      setLabel("");
      setStatus("published");
    }
    setFile(null);
    setThumb(null);
  }, [open, edition, cities]);

  const handleFile = async (f: File | undefined) => {
    if (!f) return;
    if (f.type !== "application/pdf") {
      toast.error("कृपया PDF फ़ाइल चुनें / Please select a PDF file.");
      return;
    }
    setFile(f);
    setProcessing(true);
    try {
      const { blob, pageCount } = await generateThumbnail(f);
      setThumb({ blob, pageCount, preview: URL.createObjectURL(blob) });
    } catch {
      toast.error("PDF प्रोसेस नहीं हो सका / Could not process the PDF.");
      setFile(null);
    } finally {
      setProcessing(false);
    }
  };

  const handleSave = async () => {
    const city = cities.find((c) => c.id === cityId);
    if (!city) {
      toast.error("शहर चुनें / Choose a city.");
      return;
    }
    if (!edition && (!file || !thumb)) {
      toast.error("PDF फ़ाइल आवश्यक है / A PDF file is required.");
      return;
    }
    setSaving(true);
    try {
      if (edition) {
        await updateEdition(edition, {
          cityId: city.id,
          cityNameEn: city.name_en,
          citySlug: city.slug,
          date,
          label: label.trim() || null,
          status,
          pdfFile: file ?? undefined,
          thumbnailBlob: thumb?.blob ?? undefined,
          pageCount: thumb?.pageCount,
        });
        toast.success("ई-पेपर अपडेट किया गया / Edition updated.");
      } else {
        await createEdition({
          cityId: city.id,
          cityNameEn: city.name_en,
          citySlug: city.slug,
          date,
          label: label.trim() || null,
          status,
          pdfFile: file!,
          thumbnailBlob: thumb!.blob,
          pageCount: thumb!.pageCount,
        });
        toast.success("ई-पेपर प्रकाशित किया गया / Edition saved.");
      }
      await queryClient.invalidateQueries({ queryKey: ["editions"] });
      onOpenChange(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "सहेजने में त्रुटि / Save failed.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {edition ? "ई-पेपर संपादित करें / Edit Edition" : "नया ई-पेपर / New Edition"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>शहर / City</Label>
            <Select value={cityId} onValueChange={setCityId}>
              <SelectTrigger>
                <SelectValue placeholder="शहर चुनें" />
              </SelectTrigger>
              <SelectContent>
                {cities.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name_hi} · {c.name_en}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="date">दिनांक / Date</Label>
              <Input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>स्थिति / Status</Label>
              <Select value={status} onValueChange={(v) => setStatus(v as EditionStatus)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="published">प्रकाशित / Published</SelectItem>
                  <SelectItem value="draft">ड्राफ़्ट / Draft</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="label">शीर्षक (वैकल्पिक) / Label (optional)</Label>
            <Input
              id="label"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="मुख्य संस्करण"
              maxLength={120}
            />
          </div>

          <div className="space-y-1.5">
            <Label>PDF फ़ाइल {edition ? "(बदलने के लिए चुनें)" : ""}</Label>
            <input
              ref={fileRef}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
            <Button
              type="button"
              variant="outline"
              className="w-full gap-2"
              onClick={() => fileRef.current?.click()}
              disabled={processing}
            >
              {processing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <FileUp className="h-4 w-4" />
              )}
              {file ? file.name : "PDF चुनें / Choose PDF"}
            </Button>
            {thumb ? (
              <div className="mt-2 flex items-center gap-3 rounded-lg border border-border p-2">
                <img
                  src={thumb.preview}
                  alt="preview"
                  className="h-20 w-auto rounded border border-border object-cover"
                />
                <p className="text-sm text-muted-foreground">
                  {thumb.pageCount} पृष्ठ / pages
                </p>
              </div>
            ) : null}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
            रद्द करें / Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving || processing}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "सहेजें / Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
