import { Logo } from "./Logo";
import { TIENDA } from "@/lib/tienda";

export function Footer() {
  return (
    <footer id="contacto" className="bg-[#2a2a2a] py-12 text-[#f2eee9]">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-6 px-5">
        <Logo size={26} roof="#d6b99c" className="text-white [&_span.text-mut]:text-[#cfc8c2]" />
        <div className="grid gap-1 text-[15px] text-[#cfc8c2]">
          <a href={TIENDA.instagram} target="_blank" rel="noopener" className="text-[#f2eee9] underline-offset-4 hover:underline">
            Instagram @tuhogarconestilo_uy
          </a>
          <span>© {TIENDA.nombre} · Uruguay</span>
        </div>
      </div>
    </footer>
  );
}
