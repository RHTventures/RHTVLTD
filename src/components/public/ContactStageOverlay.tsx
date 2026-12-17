import React, { useEffect, useRef } from 'react';
import { ContactPage } from '../../pages/ContactPage';
import {
  isContactStageMounted,
  type ContactStagePhase,
} from '../../utils/contactStageTransition';

export interface ContactStageOverlayProps {
  phase: ContactStagePhase;
  onRequestClose: () => void;
}

/**
 * Full-viewport front-view 3D perspective stage for the Contact page.
 * Docked directly below the sticky 64px header so the locked dark-green
 * Contact button stays visible and synchronized during opening and closing.
 */
export const ContactStageOverlay: React.FC<ContactStageOverlayProps> = ({
  phase,
  onRequestClose,
}) => {
  const planeRef = useRef<HTMLDivElement | null>(null);
  const mounted = isContactStageMounted(phase);

  // Lock document scroll while the Contact front-view plane is active
  useEffect(() => {
    if (phase !== 'opening' && phase !== 'open') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [phase]);

  // Reset plane scroll position cleanly whenever a fresh opening begins
  useEffect(() => {
    if (phase === 'opening' && planeRef.current) {
      planeRef.current.scrollTop = 0;
    }
  }, [phase]);

  // Allow Escape key to trigger the 3D closing transition
  useEffect(() => {
    if (phase !== 'opening' && phase !== 'open') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onRequestClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, onRequestClose]);

  if (!mounted) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Contact RHT Ventures Ltd."
      data-testid="contact-3d-overlay"
      data-contact-phase={phase}
      className="contact-3d-overlay"
    >
      <div className="contact-3d-backdrop" aria-hidden="true" />
      <div className="contact-3d-light-sweep" aria-hidden="true" />
      <div ref={planeRef} className="contact-3d-plane">
        <ContactPage onRequestClose={onRequestClose} transitionPhase={phase} />
      </div>
    </div>
  );
};
