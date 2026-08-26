import Link from "next/link";
import { Button } from "@/components/ui/button";

export function Footer(): React.ReactElement {
  return (
    <footer className="relative border-t border-white/5">
      <div className="mx-auto max-w-7xl px-6 py-20 text-center">
        <h2 className="font-display text-3xl font-bold text-white md:text-5xl">
          Tu colección te espera.
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-muted">
          Únete a VYRA y comienza a descubrir las criaturas del universo.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link href="/register">
            <Button size="lg">Crear cuenta gratis</Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline">
              Iniciar sesión
            </Button>
          </Link>
        </div>

        <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-white/5 pt-8 text-sm text-muted md:flex-row">
          <span className="font-display font-bold text-white">VYRA</span>
          <span>© 2026 VYRA. Todos los derechos reservados.</span>
        </div>
      </div>
    </footer>
  );
}
