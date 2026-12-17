import { crisis } from "@/data/site";

export function CrisisNotice({ className = "" }: { className?: string }) {
  return (
    <p className={`crisis ${className}`}>
      <strong>Este canal no atiende urgencias ni responde de inmediato.</strong> Si tú u otra persona están
      en riesgo, llama al <a href={crisis.emergency.href}>{crisis.emergency.label}</a> (
      {crisis.emergency.note}) o a la <a href={crisis.listening.href}>{crisis.listening.label}</a> (
      {crisis.listening.note}), o acude al servicio de urgencias más cercano.
    </p>
  );
}
