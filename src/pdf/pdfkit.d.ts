/* The published types do not know this file yet. */
declare module 'pdfkit/output' {
  export function toBlob(doc: PDFKit.PDFDocument): Promise<Blob>;
}
