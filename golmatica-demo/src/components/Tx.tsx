import { Fragment } from "react";

/** Texto con fracciones apiladas: "3/4" se muestra como numerador sobre denominador. */
export function Tx({ s }: { s: string | number | boolean }) {
  const partes = String(s).split(/(\d+\/\d+)/);
  return (
    <>
      {partes.map((p, i) => {
        const m = /^(\d+)\/(\d+)$/.exec(p);
        return m ? (
          <span key={i} className="fr"><span>{m[1]}</span><span>{m[2]}</span></span>
        ) : (
          <Fragment key={i}>{p}</Fragment>
        );
      })}
    </>
  );
}
