/**
 * Cover thumbnails for brochure PDFs on /downloads.
 * Keys match `downloads.items[].file` in locale message catalogs.
 */
export const DOWNLOAD_THUMBNAILS: Record<string, string> = {
  "/downloads/LAY_Band-und-Raupenabzuege_Graewe_161019_WEBANSICHT.pdf":
    "/images/downloads/band-raupenabzuege.png",
  "/downloads/LAY_Plattenextrusion_Graewe_161019_ANSICHT.pdf":
    "/images/downloads/plattenextrusion.png",
  "/downloads/LAY_Rohr-und-Profilwickler_Graewe_161019_WEBANSICHT.pdf":
    "/images/downloads/rohr-profilwickler.png",
  "/downloads/LAY_Trenneinrichtungen_Graewe_161019_WEBANSICHT.pdf":
    "/images/downloads/trenneinrichtungen.png",
  "/downloads/LAY_Vakuumkalibrierung_Graewe_161019_WEBANSICHT.pdf":
    "/images/downloads/vakuumkalibrierung.png",
  "/downloads/LAY_Vollautomatische-Wickler_Graewe_161019_WEBANSICHT.pdf":
    "/images/downloads/vollautomatische-wickler.png",
};

export function getDownloadThumbnail(file: string): string | undefined {
  return DOWNLOAD_THUMBNAILS[file];
}
