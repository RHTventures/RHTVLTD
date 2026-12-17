import React from 'react';
import type { CoreValueItem } from '../../types/cms';

interface BioMarqueeProps {
  coreValues?: CoreValueItem[];
}

export const MARQUEE_TITLES = [
  'Marketing Intelligence',
  'Business Development',
  'Digital Marketing Specialist',
  'Creative Architect',
  'Data Analytics',
  'Accounting Processor',
  'Agentic Business Marketing Dreamer',
] as const;

export const BioMarquee: React.FC<BioMarqueeProps> = () => {
  return (
    <div
      className="bio-marquee-wrap bio-marquee-bridged"
      aria-label="Founder domains ticker"
      data-testid="bio-domains-marquee"
    >
      {/* Subtle Arctic Harbor atmospheric glow & specular horizon hairlines */}
      <div className="bio-marquee-chroma-veil" aria-hidden="true" />
      <div className="bio-marquee-horizon-top" aria-hidden="true" />

      <div className="bio-marquee-viewport">
        <div className="bio-marquee-track">
          {[0, 1].map((dupIdx) => (
            <div
              key={dupIdx}
              aria-hidden={dupIdx === 1}
              className="bio-marquee-group"
            >
              {MARQUEE_TITLES.map((title, idx) => (
                <div key={`${dupIdx}-${idx}`} className="bio-marquee-item">
                  <span className="bio-display bio-marquee-label">{title}</span>
                  <svg
                    viewBox="0 0 20 20"
                    className="bio-marquee-star"
                    aria-hidden="true"
                  >
                    <path
                      d="M10 1.5 L11.75 8.25 L18.5 10 L11.75 11.75 L10 18.5 L8.25 11.75 L1.5 10 L8.25 8.25 Z"
                      fill="currentColor"
                    />
                  </svg>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
