"use client";
import { startTransition, useActionState, useState } from "react";
import { uploadTicket, type State } from "@/app/admin/actions";

/** Sends a file straight to Cloudinary (or to this server when Cloudinary is not set up). */
export async function upload(file: File, kind: "image" | "pdf") {
  const { url, fields } = await uploadTicket(kind);
  const body = new FormData();
  for (const [k, v] of Object.entries(fields)) body.append(k, v);
  body.append("file", file);
  const response = await fetch(url, { method: "POST", body });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error?.message ?? result.error ?? `Could not upload ${file.name}.`);
  return result.secure_url as string;
}

/** A form that shows the server's success or error message and keeps typed values after an error. */
export function ActionForm({ action, children, submit = "Save", className = "a-form", confirmText }: {
  action: (state: State, form: FormData) => Promise<State>;
  children: React.ReactNode; submit?: string; className?: string; confirmText?: string;
}) {
  const [state, run, pending] = useActionState(action, {});
  return (
    <form
      className={className}
      method="post"
      onSubmit={(e) => {
        e.preventDefault();
        if (confirmText && !confirm(confirmText)) return;
        const data = new FormData(e.currentTarget);
        startTransition(() => run(data));
      }}
    >
      {children}
      <div className="a-row">
        <button className={confirmText ? "a-btn small danger" : "a-btn"} disabled={pending}>{pending ? "Working…" : submit}</button>
        <span role="status" className={state.error ? "a-error" : "a-ok"}>{state.error ?? state.ok}</span>
      </div>
      {state.code && <RecoveryCode code={state.code} />}
    </form>
  );
}

function RecoveryCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="a-code">
      <p><strong>Your recovery code. Write it down now — it is shown only once.</strong></p>
      <output>{code}</output>
      <button type="button" className="a-btn small ghost" onClick={async () => {
        try { await navigator.clipboard.writeText(code); setCopied(true); } catch {}
      }}>{copied ? "Copied" : "Copy"}</button>
    </div>
  );
}

export function PdfField({ value }: { value: string }) {
  const [src, setSrc] = useState(value);
  const [status, setStatus] = useState("");
  return (
    <div>
      <input type="hidden" name="pdf" value={src} />
      <label>Own PDF catalogue (optional, up to 20 MB)
        <input type="file" accept="application/pdf" onChange={async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          setStatus("Uploading…");
          try { setSrc(await upload(file, "pdf")); setStatus("Uploaded. Press Save to keep it."); }
          catch (error) { setStatus((error as Error).message); }
        }} />
      </label>
      {src && <p className="a-hint"><a href={src} target="_blank" rel="noopener noreferrer">View current PDF</a> · <button type="button" className="a-link" onClick={() => setSrc("")}>Remove</button></p>}
      <p className="a-hint" role="status">{status}</p>
    </div>
  );
}

export function ConfirmButton({ message, children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { message: string }) {
  return <button {...props} className="a-btn small danger" onClick={(e) => { if (!confirm(message)) e.preventDefault(); }}>{children}</button>;
}
