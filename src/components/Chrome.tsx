import Link from "next/link";
import { nav, site } from "@/data/site";
import { CrisisNotice } from "./CrisisNotice";

export function Flower({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true" fill="currentColor">
      {[0, 72, 144, 216, 288].map((angle) => (
        <ellipse key={angle} cx="32" cy="18" rx="7.5" ry="13" transform={`rotate(${angle} 32 32)`} />
      ))}
      <circle cx="32" cy="32" r="5" fill="var(--paper)" />
    </svg>
  );
}

export function Header({ home = "" }: { home?: string }) {
  return (
    <header className="header">
      <Link href="/" className="wordmark">
        <Flower />
        <span>
          Sietecueros <small>psicología clínica</small>
        </span>
      </Link>
      <nav aria-label="Secciones">
        {nav.map((item) => (
          <a key={item.href} href={`${home}${item.href}`}>
            {item.label}
          </a>
        ))}
      </nav>
      <a className="header-cta" href={`${home}#agenda`}>
        Pedir cita
      </a>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <p className="footer-name">
        {site.professional}
        <span>
          {site.role} · {site.city}
        </span>
      </p>
      <CrisisNotice />
      <div className="footer-meta">
        <p>
          <strong>{site.demoMark}.</strong> {site.demoDetail}
        </p>
        <p>{site.registry}</p>
        <p>
          <Link href="/privacidad">Política de datos</Link> · Fotografías de Unsplash · Retrato generado con IA
        </p>
      </div>
    </footer>
  );
}
