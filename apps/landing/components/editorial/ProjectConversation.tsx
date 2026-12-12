"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Mail, PhoneCall, X } from "lucide-react";
import { useEffect, useId, useRef } from "react";
import styles from "./ProjectConversation.module.css";

const whatsapp = "https://wa.me/61402355064?text=";

export function ProjectWhatsApp({ className }: { className?: string }) {
  return (
    <a className={className} href={whatsapp + encodeURIComponent("Hi Playground, I’d like to discuss a project.")} target="_blank" rel="noreferrer">
      Message us on WhatsApp <ArrowUpRight aria-hidden="true" size={16} />
    </a>
  );
}

// Adapted from the Webstell HireDialog and its pointer-tracking hero CTA.
export function ProjectConversation({ messageHref, eyes = false, compact = false }: { messageHref: string; eyes?: boolean; compact?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const eyePanel = useRef<HTMLSpanElement>(null);
  const title = useId();
  const description = useId();

  function warmArtwork() {
    // Match the CSS image-set so an intended open reuses the same cached file.
    const artwork = new window.Image();
    artwork.src = window.devicePixelRatio > 1
      ? "/tech-solutions/contact-landscape-1200.webp"
      : "/tech-solutions/contact-landscape-600.webp";
  }

  useEffect(() => {
    if (!eyes) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    function follow(event: PointerEvent) {
      if (reducedMotion.matches || event.pointerType !== "mouse" || !eyePanel.current || dialog.current?.open) return;
      const bounds = eyePanel.current.getBoundingClientRect();
      if (bounds.bottom < 0 || bounds.top > window.innerHeight) return;
      const angle = Math.atan2(event.clientY - (bounds.top + bounds.height / 2), event.clientX - (bounds.left + bounds.width / 2));
      eyePanel.current.style.setProperty("--eye-x", `${Math.cos(angle) * 6}px`);
      eyePanel.current.style.setProperty("--eye-y", `${Math.sin(angle) * 5}px`);
    }
    window.addEventListener("pointermove", follow, { passive: true });
    return () => window.removeEventListener("pointermove", follow);
  }, [eyes]);

  return (
    <>
      <button ref={trigger} className={compact ? `${styles.trigger} ${styles.compact}` : styles.trigger} type="button" aria-label="Discuss your project" aria-haspopup="dialog" onPointerEnter={warmArtwork} onFocus={warmArtwork} onPointerDown={warmArtwork} onClick={() => dialog.current?.showModal()}>
        {eyes ? (
          <span ref={eyePanel} className={styles.eyes} aria-hidden="true"><i><b /></i><i><b /></i></span>
        ) : <span className={styles.triggerIcon}><ArrowUpRight aria-hidden="true" size={21} /></span>}
        <span className={styles.triggerLabel}>Discuss your project</span>
        {eyes && <ArrowUpRight aria-hidden="true" size={22} />}
      </button>
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-labelledby={title}
        aria-describedby={description}
        onClose={() => trigger.current?.focus({ preventScroll: true })}
        onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
      >
        <div className={styles.panel}>
          <button type="button" className={styles.close} aria-label="Close conversation options" onClick={() => dialog.current?.close()}><X aria-hidden="true" size={20} /></button>
          <h2 id={title}>Let’s talk.</h2>
          <p id={description}>Choose how you’d like to reach us.</p>
          <div className={styles.options}>
            <a className={styles.whatsapp} href={whatsapp + encodeURIComponent("Hi Playground, I’d like to discuss a project.")} target="_blank" rel="noreferrer">
              <span className={styles.optionIcon}><Image src="/tech-solutions/webstell/whatsapp-icon.png" width={30} height={30} alt="" /></span>
              <span><strong>Chat with us on WhatsApp</strong><small>Send a quick message to the team.</small></span>
              <ArrowUpRight aria-hidden="true" size={19} />
            </a>
            <Link href={messageHref} onClick={() => dialog.current?.close()}>
              <span className={styles.optionIcon}><Mail aria-hidden="true" size={22} /></span>
              <span><strong>Send us the details</strong><small>Share your brief and we’ll reply by email.</small></span>
              <ArrowUpRight aria-hidden="true" size={19} />
            </Link>
            <Link href="/schedule-project" onClick={() => dialog.current?.close()}>
              <span className={styles.optionIcon}><PhoneCall aria-hidden="true" size={22} /></span>
              <span><strong>Book a discovery call</strong><small>Request a time for a 30-minute conversation.</small></span>
              <ArrowUpRight aria-hidden="true" size={19} />
            </Link>
          </div>
        </div>
      </dialog>
    </>
  );
}
