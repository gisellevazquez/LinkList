"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

// Imágenes del contenido (no las portadas que son enlaces): se tocan para verlas aparte y hacer zoom.
const SELECTOR = "main .prose img";

export default function ImageViewer() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [img, setImg] = useState<{ src: string; alt: string } | null>(null);
  const [zoom, setZoom] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const imgs = Array.from(document.querySelectorAll<HTMLImageElement>(SELECTOR)).filter((el) => !el.closest("a"));
    imgs.forEach((el) => {
      el.classList.add("zoomable");
      el.tabIndex = 0;
      el.setAttribute("role", "button");
      el.setAttribute("aria-haspopup", "dialog");
    });
    const open = (e: Event) => {
      const el = e.currentTarget as HTMLImageElement;
      if (e instanceof KeyboardEvent) {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
      }
      setZoom(false);
      setImg({ src: el.currentSrc || el.src, alt: el.alt });
    };
    imgs.forEach((el) => {
      el.addEventListener("click", open);
      el.addEventListener("keydown", open);
    });
    return () =>
      imgs.forEach((el) => {
        el.removeEventListener("click", open);
        el.removeEventListener("keydown", open);
      });
  }, [pathname]);

  useEffect(() => {
    if (!img) return;
    dialog.current?.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [img]);

  return (
    <dialog ref={dialog} className="viewer" aria-label="Imagen ampliada" onClose={() => setImg(null)}>
      {img && (
        <>
          <div className="viewer-bar">
            <button type="button" onClick={() => setZoom((z) => !z)} aria-pressed={zoom}>
              {zoom ? "Alejar" : "Acercar"}
            </button>
            <a href={img.src} target="_blank" rel="noopener">
              Abrir imagen
            </a>
            <button type="button" onClick={() => dialog.current?.close()}>
              Cerrar
            </button>
          </div>
          <div
            className={`viewer-stage ${zoom ? "is-zoom" : ""}`}
            onClick={(e) => {
              if (e.target === e.currentTarget) dialog.current?.close();
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img.src} alt={img.alt} onClick={() => setZoom((z) => !z)} />
          </div>
        </>
      )}
    </dialog>
  );
}
