import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto grid max-w-[1240px] justify-items-start gap-4 px-5 py-28">
      <h1 className="text-[clamp(36px,5vw,52px)]">No encontramos esta página</h1>
      <p className="text-lg text-mut">Puede que el producto ya no esté disponible.</p>
      <Link href="/#productos" className="inline-block rounded-full bg-ink px-7 py-3.5 font-normal text-bg no-underline">
        Ver productos
      </Link>
    </div>
  );
}
