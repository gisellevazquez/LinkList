"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ProblemaEnJuego } from "@/lib/juego/juego";
import { Tx } from "../Tx";

type Punto = { x: number; y: number; p: number };
type Trazo = { tool: "pen" | "eraser"; pts: Punto[] };

/**
 * Hoja cuadriculada con lápiz (sensible a presión con stylus), goma, deshacer y hoja nueva.
 * Celular: sube desde abajo. Compu (≥960 px): se acopla a la derecha.
 * Está fuera de la pizarra para que el dibujo no se borre al tocar opciones; se limpia con cada problema nuevo.
 */
export function Hoja({ abierta, problema, clave, onCerrar }: { abierta: boolean; problema: ProblemaEnJuego | null; clave: string; onCerrar: () => void }) {
  const cvRef = useRef<HTMLCanvasElement>(null);
  const trazos = useRef<Trazo[]>([]);
  const actual = useRef<Trazo | null>(null);
  const [tool, setTool] = useState<"pen" | "eraser">("pen");
  const [vacia, setVacia] = useState(true);

  const dibujar = useCallback((s: Trazo) => {
    const ctx = cvRef.current?.getContext("2d");
    if (!ctx) return;
    ctx.save();
    ctx.globalCompositeOperation = s.tool === "eraser" ? "destination-out" : "source-over";
    ctx.strokeStyle = "#1d2b53"; ctx.lineCap = "round"; ctx.lineJoin = "round";
    for (let i = 1; i < s.pts.length; i++) {
      const a = s.pts[i - 1], b = s.pts[i];
      ctx.lineWidth = s.tool === "eraser" ? 22 : 2.4 * (0.6 + (b.p ?? 0.5) * 0.8);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    if (s.pts.length === 1 && s.tool === "pen") { ctx.fillStyle = "#1d2b53"; ctx.beginPath(); ctx.arc(s.pts[0].x, s.pts[0].y, 1.6, 0, 7); ctx.fill(); }
    ctx.restore();
  }, []);

  const redibujar = useCallback(() => {
    const cv = cvRef.current, ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    ctx.clearRect(0, 0, cv.width, cv.height);
    trazos.current.forEach(dibujar);
    setVacia(trazos.current.length === 0);
  }, [dibujar]);

  const medir = useCallback(() => {
    const cv = cvRef.current;
    if (!cv) return;
    const r = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    cv.getContext("2d")?.setTransform(dpr, 0, 0, dpr, 0, 0);
    redibujar();
  }, [redibujar]);

  // Hoja nueva en cada problema.
  useEffect(() => { trazos.current = []; actual.current = null; setTool("pen"); redibujar(); }, [clave, redibujar]);

  useEffect(() => {
    const movil = matchMedia("(max-width:959px)").matches;
    document.body.classList.toggle("sheet-open", abierta);
    document.body.classList.toggle("sheet-open-m", abierta && movil);
    if (!abierta) return;
    const raf = requestAnimationFrame(medir);
    window.addEventListener("resize", medir);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", medir); };
  }, [abierta, medir]);
  useEffect(() => () => document.body.classList.remove("sheet-open", "sheet-open-m"), []);

  const pos = (e: React.PointerEvent | PointerEvent): Punto => {
    const r = cvRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top, p: e.pointerType === "pen" ? e.pressure : 0.5 };
  };

  return (
    <section className="sheet" id="sheet" hidden={!abierta} aria-label="Hoja para hacer cuentas">
      <div className="grab"><i /></div>
      <div className="peek" id="peek">
        {problema && <><Tx s={problema.text} />{problema.math && <div className="math"><Tx s={problema.math} /></div>}</>}
      </div>
      <div className="tools" role="toolbar" aria-label="Herramientas de la hoja">
        <button className="tool" aria-pressed={tool === "pen"} title="Lápiz" onClick={() => setTool("pen")}>✏️ Lápiz</button>
        <button className="tool" aria-pressed={tool === "eraser"} title="Goma" onClick={() => setTool("eraser")}>🧽 Goma</button>
        <button className="tool" title="Deshacer" aria-label="Deshacer" onClick={() => { trazos.current.pop(); redibujar(); }}>↩︎</button>
        <button className="tool" title="Hoja nueva" aria-label="Hoja nueva" onClick={() => { trazos.current = []; redibujar(); }}>🗑</button>
        <button className="tool close" onClick={onCerrar}>Listo</button>
      </div>
      <div className="paper">
        <canvas
          ref={cvRef}
          aria-label="Hoja cuadriculada: dibujá con el dedo o el mouse"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            actual.current = { tool, pts: [pos(e)] };
            trazos.current.push(actual.current);
            redibujar();
          }}
          onPointerMove={(e) => {
            const cur = actual.current;
            if (!cur) return;
            const evs = e.nativeEvent.getCoalescedEvents?.() ?? [e.nativeEvent];
            const lista = evs.length ? evs : [e.nativeEvent];
            for (const ev of lista) cur.pts.push(pos(ev));
            dibujar({ tool: cur.tool, pts: cur.pts.slice(-lista.length - 1) });
          }}
          onPointerUp={() => { actual.current = null; }}
          onPointerCancel={() => { actual.current = null; }}
        />
        <div className="empty" hidden={!vacia}>Hacé tus cuentas acá con el dedo</div>
      </div>
    </section>
  );
}
