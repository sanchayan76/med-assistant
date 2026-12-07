export interface StoredPdfDocument {
  filename: string
  base64: string
  size: number
  uploadedAt: number
}

declare global {
  // eslint-disable-next-line no-var
  var __viraPdfStore: StoredPdfDocument | null | undefined
}

export function setStoredPdf(doc: StoredPdfDocument): void {
  globalThis.__viraPdfStore = doc
}

export function getStoredPdf(): StoredPdfDocument | null {
  return globalThis.__viraPdfStore ?? null
}
