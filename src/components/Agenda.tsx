"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { agenda, site } from "@/data/site";
import { CrisisNotice } from "./CrisisNotice";
import { DemoDialog } from "./DemoDialog";

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

// Agenda simulada: todo queda en el estado de React. No hay peticiones,
// almacenamiento ni campo de motivo de consulta.
export function Agenda() {
  const [name, setName] = useState("");
  const [mode, setMode] = useState("");
  const [day, setDay] = useState("");
  const [slot, setSlot] = useState("");
  const [consent, setConsent] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  const missing = [
    !name.trim() && "tu nombre",
    !mode && "la modalidad",
    !day && "el día",
    !slot && "la franja",
    !consent && "la autorización",
  ].filter(Boolean) as string[];
  const ready = missing.length === 0;

  const message = `Hola, soy ${name.trim()}. Quisiera pedir una primera cita: ${lowerFirst(mode)}, ${lowerFirst(day)} en la ${lowerFirst(slot)}. Autorizo el tratamiento de mis datos según la política de ${site.practiceFull}.`;

  return (
    <div className="agenda-grid">
      {/* method="dialog": sin JavaScript, el formulario tampoco envía nada. */}
      <form className="agenda-form" method="dialog" onSubmit={(e) => e.preventDefault()}>
        <label className="field">
          <span className="field-label">Tu nombre</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="off"
            maxLength={40}
            placeholder="Puede ser inventado"
          />
        </label>

        <fieldset>
          <legend className="field-label">Modalidad</legend>
          <div className="choices">
            {agenda.modes.map((m) => (
              <label className="choice" key={m}>
                <input type="radio" name="modalidad" checked={mode === m} onChange={() => setMode(m)} />
                <span>{m}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="field-label">Día que te sirve</legend>
          <div className="choices">
            {agenda.days.map((d) => (
              <label className="choice" key={d}>
                <input type="radio" name="dia" checked={day === d} onChange={() => setDay(d)} />
                <span>{d}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="field-label">Franja</legend>
          <div className="choices">
            {agenda.slots.map((s) => (
              <label className="choice" key={s.name}>
                <input type="radio" name="franja" checked={slot === s.name} onChange={() => setSlot(s.name)} />
                <span>
                  {s.name} <small>{s.hours}</small>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <label className="consent">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span>
            Autorizo el tratamiento de mis datos según la{" "}
            {/* Pestaña nueva: así no se pierde lo que ya se escogió. */}
            <Link href="/privacidad" target="_blank" rel="noopener noreferrer">
              política de datos
            </Link> (demo: no se guarda ni se envía nada).
          </span>
        </label>
      </form>

      <aside className="summary" aria-live="polite">
        <p className="field-label">Tu solicitud</p>
        <p className="summary-text">
          <em data-empty={!name.trim()}>{name.trim() || "Tu nombre"}</em>, cita{" "}
          <em data-empty={!mode}>{mode ? lowerFirst(mode) : "en la modalidad que elijas"}</em>, el{" "}
          <em data-empty={!day}>{day ? lowerFirst(day) : "día que te sirva"}</em> en la{" "}
          <em data-empty={!slot}>{slot ? lowerFirst(slot) : "franja que prefieras"}</em>.
        </p>
        <button
          type="button"
          className="button"
          disabled={!ready}
          aria-describedby="agenda-status"
          onClick={() => dialog.current?.showModal()}
        >
          Pedir cita por WhatsApp
        </button>
        <p className="hint" id="agenda-status">
          {ready
            ? "Es una solicitud: la cita queda en firme cuando el consultorio la confirma."
            : `Para pedirla, completa: ${new Intl.ListFormat("es").format(missing)}.`}
        </p>
        <CrisisNotice />
      </aside>

      <DemoDialog ref={dialog} message={message} />
    </div>
  );
}
