"use client";

import QR from "qrcode";
import { type HTMLAttributes, useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export type QRCodeProps = HTMLAttributes<HTMLDivElement> & {
  data: string;
  foreground?: string;
  background?: string;
  robustness?: "L" | "M" | "Q" | "H";
};

export const QRCode = ({
  data,
  foreground = "#1B241E",
  background = "#FAF7F0",
  robustness = "M",
  className,
  ...props
}: QRCodeProps) => {
  const [svg, setSVG] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const generateQR = async () => {
      try {
        const newSvg = await QR.toString(data, {
          type: "svg",
          color: {
            dark: foreground,
            light: background,
          },
          width: 200,
          errorCorrectionLevel: robustness,
          margin: 1,
        });
        if (active) setSVG(newSvg);
      } catch {
        if (active) setSVG(null);
      }
    };
    generateQR();
    return () => {
      active = false;
    };
  }, [data, foreground, background, robustness]);

  if (!svg) {
    return <div className={cn("size-full bg-paper-2", className)} aria-hidden="true" {...props} />;
  }

  return (
    <div
      className={cn("size-full [&_svg]:size-full", className)}
      // biome-ignore lint/security/noDangerouslySetInnerHtml: "Required for SVG"
      dangerouslySetInnerHTML={{ __html: svg }}
      {...props}
    />
  );
};
