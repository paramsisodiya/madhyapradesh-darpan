// Client-only PDF.js helpers. Import lazily from browser code paths.
import * as pdfjsLib from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

export type PdfDocument = pdfjsLib.PDFDocumentProxy;

export async function loadPdf(source: string | ArrayBuffer): Promise<PdfDocument> {
  const task =
    typeof source === "string"
      ? pdfjsLib.getDocument(source)
      : pdfjsLib.getDocument({ data: source });
  return task.promise;
}

/** Render a single page onto a canvas at the requested scale. */
export async function renderPage(
  doc: PdfDocument,
  pageNumber: number,
  canvas: HTMLCanvasElement,
  scale: number,
): Promise<void> {
  const page = await doc.getPage(pageNumber);
  const viewport = page.getViewport({ scale });
  const context = canvas.getContext("2d");
  if (!context) return;
  const outputScale = window.devicePixelRatio || 1;
  canvas.width = Math.floor(viewport.width * outputScale);
  canvas.height = Math.floor(viewport.height * outputScale);
  canvas.style.width = `${Math.floor(viewport.width)}px`;
  canvas.style.height = `${Math.floor(viewport.height)}px`;
  const transform = outputScale !== 1 ? [outputScale, 0, 0, outputScale, 0, 0] : undefined;
  await page.render({ canvasContext: context, viewport, transform }).promise;
}

/** Generate a JPEG thumbnail Blob from page 1 of a PDF file. */
export async function generateThumbnail(
  file: File | ArrayBuffer,
  maxWidth = 800,
): Promise<{ blob: Blob; pageCount: number }> {
  const buffer = file instanceof ArrayBuffer ? file : await file.arrayBuffer();
  const doc = await loadPdf(buffer.slice(0));
  const page = await doc.getPage(1);
  const initial = page.getViewport({ scale: 1 });
  const scale = Math.min(2, maxWidth / initial.width);
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  canvas.width = Math.floor(viewport.width);
  canvas.height = Math.floor(viewport.height);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas not supported");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: context, viewport }).promise;
  const pageCount = doc.numPages;
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Thumbnail failed"))),
      "image/jpeg",
      0.85,
    );
  });
  return { blob, pageCount };
}

export async function getPdfPageCount(file: File | ArrayBuffer): Promise<number> {
  const buffer = file instanceof ArrayBuffer ? file : await file.arrayBuffer();
  const doc = await loadPdf(buffer.slice(0));
  return doc.numPages;
}
