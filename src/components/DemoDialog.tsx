"use client";

import { useId, type RefObject } from "react";
import { site } from "@/data/site";

// Aviso que reemplaza a WhatsApp en la demo: muestra el mensaje y no envía nada.
export function DemoDialog({ ref, message }: { ref: RefObject<HTMLDialogElement | null>; message: string }) {
  const titleId = useId();

  return (
    <dialog ref={ref} className="demo-dialog" aria-labelledby={titleId} data-lenis-prevent>
      <p className="field-label">{site.demoMark}</p>
      <h3 id={titleId}>
        Aquí se abriría <em>WhatsApp</em>
      </h3>
      <p>
        Esto es una demo: no hay número de contacto y no se envió ni guardó nada. En un sitio real, el chat se
        abriría con este mensaje ya escrito:
      </p>
      <blockquote>{message}</blockquote>
      <form method="dialog">
        <button className="button" autoFocus>
          Entendido
        </button>
      </form>
    </dialog>
  );
}
