// Esquema lateral y simplificado del cerebro, con la frente a la izquierda.
// La amígdala y el hipocampo están en profundidad: por eso su contorno va punteado.

export type PartId = "amigdala" | "hipocampo" | "prefrontal";

const lines = [
  // Contorno del cerebro
  "M236 374C204 366 178 380 150 368C128 360 108 352 96 334C74 320 64 292 72 268C64 236 80 200 106 184C108 152 140 122 178 118C194 90 236 74 274 80C300 54 356 46 392 60C428 44 488 50 516 72C552 66 602 88 620 116C660 122 692 156 696 188C726 206 744 248 732 280C748 308 740 348 712 362C708 388 676 402 648 394C630 404 614 400 600 408C588 436 550 452 520 446C498 466 456 470 428 460C400 478 352 484 326 472C296 484 250 474 238 452C214 440 204 412 218 398C220 386 228 378 236 374Z",
  // Surco lateral y surco central
  "M236 374C290 352 340 356 390 338C440 322 480 304 540 286C552 278 558 266 556 254",
  "M408 58C392 96 424 116 402 150C382 182 396 208 372 234C352 258 368 290 346 326",
  // Pliegues
  "M336 72C322 112 350 132 326 170C308 200 322 226 300 260C290 278 292 298 284 318",
  "M468 62C456 100 486 128 464 162C446 190 462 214 436 246C420 268 424 286 408 312",
  "M322 130C284 118 262 146 230 146C200 146 190 170 160 176",
  "M306 226C272 214 256 242 222 236C190 230 176 260 138 258",
  "M112 300C136 290 150 312 178 304C196 298 208 312 224 310",
  "M468 150C510 140 530 174 568 170C600 168 612 196 646 202",
  "M600 116C592 144 616 158 604 188",
  "M540 286C566 250 604 268 594 300",
  "M652 248C676 262 668 292 698 300",
  "M626 330C650 318 668 344 696 336",
  "M262 406C310 388 340 408 392 388C444 370 478 378 520 350C548 332 560 316 584 312",
  "M286 444C330 430 360 446 404 430C452 412 486 426 530 400C556 386 578 386 600 372",
  // Cerebelo
  "M532 446C560 420 612 404 660 400C700 398 716 420 702 448C686 488 636 510 590 506C548 502 522 478 532 446Z",
  "M552 462C590 440 640 428 698 430",
  "M556 478C598 462 642 452 692 456",
  "M576 494C606 484 640 478 668 478",
  // Tronco encefálico
  "M470 464C452 478 456 508 492 520",
  "M470 464C484 490 494 520 500 556C504 580 508 596 516 610",
  "M536 502C536 526 540 550 548 574C552 590 556 600 560 606",
];

const shapes: Record<PartId, string> = {
  amigdala: "M266 420C266 398 288 390 306 399C320 408 318 428 302 437C284 446 266 438 266 420Z",
  hipocampo:
    "M320 424C340 412 368 420 400 416C432 412 456 396 468 376C476 362 496 366 494 384C490 410 460 436 420 444C388 451 350 452 330 444C316 439 310 430 320 424Z",
  prefrontal:
    "M262 82C236 82 194 90 178 118C140 122 108 152 106 184C80 200 64 236 72 268C64 292 74 320 96 334C108 352 128 360 150 368C178 380 204 366 236 374C252 340 264 300 258 262C252 222 282 190 274 150C268 122 276 100 262 82Z",
};

// Se pintan de la más grande a la más pequeña: la pequeña queda encima y recibe el cursor.
const stack: PartId[] = ["prefrontal", "hipocampo", "amigdala"];

type BrainProps = {
  active: PartId;
  onPick: (id: PartId, how: "hover" | "tap") => void;
};

export function Brain({ active, onPick }: BrainProps) {
  return (
    <svg
      className="brain brain-main"
      viewBox="50 32 710 590"
      role="img"
      aria-label="Dibujo lateral y simplificado del cerebro, con la frente a la izquierda."
    >
      <defs>
        <filter id="zone-blur" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>

      {/* Las zonas van debajo de las líneas: se ilumina el color, no se tapa el dibujo. */}
      <g className="brain-zones">
        {stack.map((id) => (
          <g
            key={id}
            className="zone"
            data-zone={id}
            data-deep={id !== "prefrontal" || undefined}
            data-active={active === id || undefined}
            onPointerEnter={(event) => event.pointerType === "mouse" && onPick(id, "hover")}
            onClick={() => onPick(id, "tap")}
          >
            <path className="zone-glow" d={shapes[id]} filter="url(#zone-blur)" />
            <path className="zone-fill" d={shapes[id]} />
            <path className="zone-trace" d={shapes[id]} pathLength={1} />
          </g>
        ))}
      </g>

      <g className="brain-lines">
        {lines.map((d) => (
          <path key={d} d={d} pathLength={1} />
        ))}
      </g>
    </svg>
  );
}
