"use client";

import { Check, Eye, EyeOff } from "lucide-react";
import { useId, useState } from "react";
import styles from "./product.module.css";

export function SignupPreview() {
  const [name, setName] = useState("");
  const [fixed, setFixed] = useState(false);
  const inputId = useId();

  return (
    <div className={styles.signupPreview}>
      <div className={styles.browserBar}><span>JobPitch · Signup example</span><span aria-hidden="true">···</span></div>
      <div className={styles.sampleForm}>
        <span className={styles.formTitle}>Create your account</span>
        <p>Try typing a name, then reveal the fix.</p>
        <div className={styles.field}>
          <label className={fixed ? styles.visibleLabel : styles.hiddenLabel} htmlFor={inputId}>Full name</label>
          <input id={inputId} autoComplete="off" value={name} onChange={event => setName(event.target.value)} placeholder="Full name" />
        </div>
        <p className={styles.fieldStatus} role="status">
          {fixed ? <><Eye size={16} aria-hidden="true" />The label stays visible as you type.</> : name ? <><EyeOff size={16} aria-hidden="true" />The field no longer shows what belongs here.</> : <><Eye size={16} aria-hidden="true" />The placeholder is the only visible label.</>}
        </p>
        <button className={styles.fixButton} type="button" aria-pressed={fixed} onClick={() => setFixed(!fixed)}>
          {fixed && <Check size={16} aria-hidden="true" />}{fixed ? "Show original" : "Show the fix"}
        </button>
      </div>
      <div className={styles.observation}><strong>A small change to test</strong><p>Keep the label visible. Then watch a customer try the form.</p></div>
    </div>
  );
}
