"use client";
import { useId, useState } from "react";
import Icon from "@/components/Icon";
import { passwordProblem } from "@/lib/util";

export default function PasswordField({ label, name, autoComplete, rules, autoFocus }: {
  label: string; name: string; autoComplete: "current-password" | "new-password"; rules?: boolean; autoFocus?: boolean;
}) {
  const [show, setShow] = useState(false);
  const [value, setValue] = useState("");
  const [caps, setCaps] = useState(false);
  const id = useId();
  const problem = rules && value ? passwordProblem(value) : "";
  const score = !value ? 0 : problem ? 1 : value.length >= 12 && /[^a-z0-9]/i.test(value) ? 3 : 2;
  return (
    <div className="a-field">
      <label htmlFor={id}>{label}</label>
      <div className="a-pass">
        <Icon name="lock" size={18} />
        <input
          id={id} name={name} type={show ? "text" : "password"} required autoFocus={autoFocus} autoComplete={autoComplete}
          autoCapitalize="none" spellCheck={false}
          onChange={(e) => setValue(e.target.value)}
          onKeyUp={(e) => setCaps(e.getModifierState("CapsLock"))}
        />
        <button type="button" aria-pressed={show} aria-label={show ? `Hide ${label}` : `Show ${label}`} title={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)}>
          <Icon name={show ? "eyeOff" : "eye"} />
        </button>
      </div>
      {caps && <p className="a-error a-small">Caps Lock is on.</p>}
      {rules && (
        <>
          <div className="a-meter" data-score={score} aria-hidden="true"><i /><i /><i /></div>
          <p className={`a-small ${problem ? "a-error" : value ? "a-ok" : "a-hint"}`}>{value ? problem || (score === 3 ? "Strong password." : "Good password.") : "8 or more characters, with letters and numbers."}</p>
        </>
      )}
    </div>
  );
}
