import { Link } from "wouter";

/**
 * Static hosting answers unknown paths with the SPA fallback, so this page is
 * reachable from any bad link. It stays in the dark, high-contrast style and
 * offers one clear way back.
 */
export default function NotFound() {
  return (
    <div>
      <p className="eyebrow">Page not found</p>
      <h1 className="mt-4 text-4xl font-semibold sm:text-6xl">That page is not here.</h1>
      <p className="mt-5 max-w-xl text-[1.15rem] text-muted">
        The link may be old, or the address may have a typo. Everything in SonusLab lives in four
        places, and the home page lists them all.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-primary">
          Back to the home page
        </Link>
        <Link href="/tutor" className="btn">
          Open the voice tutor
        </Link>
      </div>
    </div>
  );
}
