"use client";

import { useEffect, useRef } from "react";
import QRCode from "qrcode";
import { Download, ExternalLink } from "lucide-react";

interface QrCodeDisplayProps {
  qrCode: string;
  vehicleLabel: string;
}

export function QrCodeDisplay({ qrCode, vehicleLabel }: QrCodeDisplayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://garagepassport.com";
  const url = `${appUrl}/v/${qrCode}`;

  useEffect(() => {
    if (canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, url, {
        width: 200,
        margin: 2,
        color: { dark: "#0f172a", light: "#ffffff" },
      });
    }
  }, [url]);

  function downloadQr() {
    if (!canvasRef.current) return;
    const link = document.createElement("a");
    link.download = `garagepassport-${qrCode}.png`;
    link.href = canvasRef.current.toDataURL();
    link.click();
  }

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <h3 className="font-semibold text-sm mb-3">QR kód vozidla</h3>
      <div className="flex justify-center mb-3">
        <canvas ref={canvasRef} className="rounded-lg" />
      </div>
      <p className="text-xs text-muted-foreground text-center mb-3 font-mono break-all">{qrCode}</p>
      <div className="flex gap-2">
        <button
          onClick={downloadQr}
          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-border py-2 text-xs font-medium hover:bg-muted transition-colors"
        >
          <Download className="size-3.5" />
          Stiahnuť
        </button>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-border py-2 text-xs font-medium hover:bg-muted transition-colors"
        >
          <ExternalLink className="size-3.5" />
          Otvoriť
        </a>
      </div>
      <p className="text-xs text-muted-foreground text-center mt-3">
        Nalepiť na vozidlo pre okamžitý prístup k histórii
      </p>
    </div>
  );
}
