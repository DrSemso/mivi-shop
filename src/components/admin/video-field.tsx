"use client";

import { useState } from "react";
import { Film, X } from "lucide-react";
import { createVideoUpload } from "@/app/admin/actions";

const MAX_MB = 100;
const MAX_SEC = 90;

function duration(file: File) {
  return new Promise<number>((resolve) => {
    const v = document.createElement("video");
    v.preload = "metadata";
    v.onloadedmetadata = () => { resolve(v.duration); URL.revokeObjectURL(v.src); };
    v.onerror = () => resolve(0);
    v.src = URL.createObjectURL(file);
  });
}

/** Šalje video pravo u Supabase (sa procentom), a forma čuva samo link. */
export function VideoField({ initial }: { initial?: string | null }) {
  const [url, setUrl] = useState(initial ?? "");
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");

  async function pick(file?: File) {
    setError("");
    if (!file) return;
    if (file.size > MAX_MB * 1024 * 1024) return setError(`Video je veći od ${MAX_MB} MB. Snimite kraće ili u 1080p (ne 4K).`);
    const sec = await duration(file);
    if (sec > MAX_SEC) return setError(`Video traje ${Math.round(sec)} s. Najviše ${MAX_SEC} sekundi.`);
    const ext = file.name.split(".").pop() || "mp4";
    const res = await createVideoUpload(ext);
    if (!res.ok) return setError(res.message);
    setProgress(0);
    const body = new FormData();
    body.append("cacheControl", "31536000");
    body.append("", file);
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/upload/sign/videos/${res.path}?token=${encodeURIComponent(res.token)}`);
    xhr.setRequestHeader("apikey", process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "");
    xhr.setRequestHeader("x-upsert", "false");
    xhr.upload.onprogress = (e) => e.lengthComputable && setProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      setProgress(null);
      if (xhr.status >= 200 && xhr.status < 300) setUrl(res.url);
      else setError(xhr.status === 413 ? `Video je prevelik za server (više od ${MAX_MB} MB).` : "Video nije poslat, pokušajte ponovo.");
    };
    xhr.onerror = () => { setProgress(null); setError("Veza je prekinuta, pokušajte ponovo."); };
    xhr.send(body);
  }

  return (
    <div>
      <input type="hidden" name="video" value={url} />
      {url ? (
        <div className="relative w-44">
          <video src={url} controls playsInline preload="metadata" className="aspect-[4/5] w-full rounded-[8px] bg-black object-cover" />
          <button type="button" onClick={() => setUrl("")} aria-label="Ukloni video" className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-white/90 text-danger"><X size={16} /></button>
        </div>
      ) : progress != null ? (
        <div className="w-full max-w-[320px]">
          <p className="text-[14px]">Šaljem video… {progress}%</p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface"><div className="h-full bg-navy transition-all" style={{ width: `${progress}%` }} /></div>
          <p className="mt-1 text-[12.5px] text-muted">Ne zatvarajte stranicu dok ne stigne do 100%.</p>
        </div>
      ) : (
        <label className="grid aspect-[4/5] w-28 cursor-pointer place-items-center rounded-[8px] border border-dashed border-line bg-surface text-center text-[13px] text-muted hover:border-ink">
          <span className="flex flex-col items-center gap-1 p-2"><Film size={22} /> Dodaj video</span>
          <input type="file" accept="video/mp4,video/quicktime,video/webm" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
        </label>
      )}
      {error && <p className="mt-2 text-[13.5px] text-danger">{error}</p>}
      <p className="mt-2 text-[12.5px] text-muted">Jedan video po proizvodu, do {MAX_SEC} s i {MAX_MB} MB. Najbolje uspravno, 1080p, 10–30 sekundi. Na sajtu se učitava tek kad ga kupac pusti.</p>
    </div>
  );
}
