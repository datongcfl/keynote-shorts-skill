import { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";

const MISANS_FACES: { weight: string; file: string }[] = [
  { weight: "400", file: "fonts/misans/MiSans-Regular.woff2" },
  { weight: "500", file: "fonts/misans/MiSans-Medium.woff2" },
  { weight: "600", file: "fonts/misans/MiSans-Semibold.woff2" },
  { weight: "700", file: "fonts/misans/MiSans-Bold.woff2" },
  { weight: "800", file: "fonts/misans/MiSans-Heavy.woff2" },
];

let fontsLoadedPromise: Promise<void> | null = null;

const loadMiSansOnce = (): Promise<void> => {
  if (fontsLoadedPromise) {
    return fontsLoadedPromise;
  }

  fontsLoadedPromise = Promise.all(
    MISANS_FACES.map(async ({ weight, file }) => {
      const face = new FontFace(
        "MiSans",
        `url("${staticFile(file)}") format("woff2")`,
        {
          weight,
          style: "normal",
          display: "block",
        },
      );
      const loaded = await face.load();
      document.fonts.add(loaded);
    }),
  )
    .then(() => document.fonts.ready)
    .then(() => undefined);

  return fontsLoadedPromise;
};

/**
 * Ensures all 5 local MiSans WOFF2 weights (400–800) finish loading before
 * Remotion captures frames, preventing fallback to system fonts.
 */
export const useMiSansFonts = (): boolean => {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const handle = delayRender("Loading MiSans WOFF2 fonts");
    let cancelled = false;

    loadMiSansOnce()
      .then(() => {
        if (!cancelled) {
          setReady(true);
        }
        continueRender(handle);
      })
      .catch(() => {
        continueRender(handle);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return ready;
};
