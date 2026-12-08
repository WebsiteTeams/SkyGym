import Link from "next/link";
import { ButtonLink } from "@/components/common/Button";

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-mist px-4 text-center">
      <Link href="/" className="mb-10 font-display text-xl font-extrabold text-navy">
        SKY GYM
      </Link>
      <p className="font-display text-8xl font-extrabold text-royal">404</p>
      <h1 className="mt-4 text-3xl font-extrabold">Page not found</h1>
      <p className="mt-3 max-w-md">The page you are looking for may have moved or no longer exists.</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <ButtonLink href="/" arrow>
          Back to home
        </ButtonLink>
        <ButtonLink href="/contact" variant="outline">
          Contact us
        </ButtonLink>
      </div>
    </main>
  );
}
