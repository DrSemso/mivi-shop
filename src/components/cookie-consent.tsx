"use client";

import Link from "next/link";
import Script from "next/script";
import { useEffect, useState } from "react";
import { applyConsent } from "./meta-pixel";
import { TRACKING_KEY, TRACKING_URL, trackingOn } from "@/lib/tracking";

const CHOICE = "mivi-kolacici-v1";
const OPEN = "mivi-kolacici-otvori";

/** Skripta za merenje i traka za saglasnost. Piksel, GA4 i alat čekaju izbor posetioca. */
export function CookieConsent() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!trackingOn) return;
    let choice: string | null = null;
    try { choice = localStorage.getItem(CHOICE); } catch {}
    if (choice) applyConsent(choice === "da");
    else setOpen(true);
    const show = () => setOpen(true);
    window.addEventListener(OPEN, show);
    return () => window.removeEventListener(OPEN, show);
  }, []);

  if (!trackingOn) return null;

  const choose = (granted: boolean) => {
    try { localStorage.setItem(CHOICE, granted ? "da" : "ne"); } catch {}
    applyConsent(granted);
    setOpen(false);
  };

  return (
    <>
      <Script src={`${TRACKING_URL}/t.js`} data-key={TRACKING_KEY} data-auto="false" strategy="afterInteractive" />
      {open && (
        <section aria-label="Kolačići" className="fixed inset-x-3 bottom-3 z-40 mx-auto max-w-[420px] rounded-[12px] border border-line bg-card p-4 shadow-xl sm:inset-x-auto sm:bottom-5 sm:left-5">
          <p className="text-[13.5px]">
            Uz vaš pristanak merimo posete i koji oglasi dovode kupce, i te podatke šaljemo kompanijama Meta i Google. Sajt radi isto i bez toga.{" "}
            <Link href="/politika-privatnosti" className="link">Više o tome</Link>
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button type="button" onClick={() => choose(false)} className="btn btn-outline py-2.5">Odbijam</button>
            <button type="button" onClick={() => choose(true)} className="btn btn-outline py-2.5">Prihvatam</button>
          </div>
        </section>
      )}
    </>
  );
}

/** Dugme u podnožju: saglasnost mora da se povuče lako kao što je data. */
export function CookieSettings() {
  return <button type="button" className="hover:underline" onClick={() => window.dispatchEvent(new Event(OPEN))}>Podešavanja kolačića</button>;
}
