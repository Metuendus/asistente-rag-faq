import { ShieldAlert } from "lucide-react";

export function DisclaimerBanner() {
  return (
    <div role="note" className="bg-ink px-4 py-2 text-center text-[13px] leading-snug text-white">
      <p className="mx-auto inline-flex max-w-5xl items-start gap-2 text-left sm:items-center">
        <ShieldAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 sm:mt-0" />
        <span>
          <strong className="font-semibold">Ejercicio de evaluación. No es un canal oficial.</strong> No escribas datos
          personales, números de tarjeta ni contraseñas.
        </span>
      </p>
    </div>
  );
}
