import type { Metadata } from "next";
import Link from "next/link";
import { Footer, Header } from "@/components/Chrome";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: `Política de datos (texto de ejemplo) · ${site.practiceFull} (demo ficticia)`,
};

export default function Privacy() {
  return (
    <>
      <Header home="/" />
      <main className="legal">
        <p className="demo-mark">
          <strong>{site.demoMark}.</strong> {site.demoDetail}
        </p>
        <h1>
          Política de <em>datos</em>
        </h1>
        <p className="sample-tag">
          <strong>Texto de ejemplo.</strong> No es una política vigente ni está aprobada para un consultorio real.
        </p>
        <p>
          <strong>En esta demo no se recoge ningún dato.</strong> Lo que escribes en la agenda se queda en la
          pantalla: no se envía, no se guarda y desaparece al recargar la página. No usamos analítica ni
          píxeles.
        </p>
        <h2>Qué incluiría la política de un consultorio real</h2>
        <ul>
          <li>Quién es responsable de los datos, su identificación y cómo contactarlo.</li>
          <li>Para qué se usan: gestionar la solicitud de cita.</li>
          <li>
            Que los datos de salud son sensibles y que no hay obligación de autorizar su tratamiento. La agenda
            no pide el motivo de consulta.
          </li>
          <li>Cómo conocer, actualizar, rectificar o suprimir los datos y revocar la autorización.</li>
        </ul>
        <p>
          En Colombia rige la Ley 1581 de 2012 y su reglamentación en el Decreto 1074 de 2015. Este texto es de
          ejemplo y no reemplaza la política que debe aprobar cada consultorio con su asesor.
        </p>
        <p>
          <Link className="button" href="/#agenda">
            Volver a la agenda
          </Link>
        </p>
      </main>
      <Footer />
    </>
  );
}
