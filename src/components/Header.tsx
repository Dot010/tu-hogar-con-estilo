import Link from "next/link";
import { Logo } from "./Logo";
import { CarritoBoton } from "./carrito/CarritoBoton";
import { LuzBoton } from "./efectos/LuzBoton";

const LINKS = [
  { href: "/#productos", label: "Productos" },
  { href: "/#ambientes", label: "Ambientes" },
  { href: "/#contacto", label: "Contacto" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg">
      <div className="mx-auto flex h-[74px] max-w-[1240px] items-center gap-5 px-5">
        <Link href="/" aria-label="Tu Hogar con Estilo, inicio" className="text-ink no-underline">
          <Logo size={22} />
        </Link>
        <nav aria-label="Principal" className="ml-auto hidden gap-7 sm:flex">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="text-[15px] font-normal text-ink no-underline hover:text-acct">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3 sm:ml-0">
          <LuzBoton />
          <CarritoBoton />
        </div>
      </div>
    </header>
  );
}
