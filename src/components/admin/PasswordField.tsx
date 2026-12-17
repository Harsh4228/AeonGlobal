"use client";
import { useState } from "react";
import { passwordProblem } from "@/lib/util";

export default function PasswordField({ label, name, autoComplete, rules, autoFocus }: {
  label: string; name: string; autoComplete: "current-password" | "new-password"; rules?: boolean; autoFocus?: boolean;
}) {
  const [show, setShow] = useState(false);
  const [value, setValue] = useState("");
  const [caps, setCaps] = useState(false);
  const id = `pw-${name}`;
  const problem = rules && value ? passwordProblem(value) : "";
  return (
    <div className="a-field">
      <label htmlFor={id}>{label}</label>
      <div className="a-pass">
        <input
          id={id} name={name} type={show ? "text" : "password"} required autoFocus={autoFocus} autoComplete={autoComplete}
          autoCapitalize="none" spellCheck={false}
          onChange={(e) => setValue(e.target.value)}
          onKeyUp={(e) => setCaps(e.getModifierState("CapsLock"))}
        />
        <button type="button" aria-pressed={show} aria-label={show ? `Hide ${label}` : `Show ${label}`} onClick={() => setShow(!show)}>
          {show ? "Hide" : "Show"}
        </button>
      </div>
      {caps && <p className="a-error a-small">Caps Lock is on.</p>}
      {rules && <p className={`a-small ${problem ? "a-error" : value ? "a-ok" : "a-hint"}`}>{value ? problem || "Good password." : "8 or more characters, with letters and numbers."}</p>}
    </div>
  );
}
