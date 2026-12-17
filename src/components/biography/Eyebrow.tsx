import React from 'react';
import { useInView } from './useInView';

interface EyebrowProps {
  index: string;
  label: string;
  rightLabel?: string;
}

export const Eyebrow: React.FC<EyebrowProps> = ({ index, label, rightLabel }) => {
  const { ref, inView } = useInView<HTMLDivElement>('0px 0px -4% 0px');

  return (
    <div
      ref={ref}
      className={`bio-eyebrow${inView ? ' is-visible' : ''}`}
      data-testid={`bio-eyebrow-${index}`}
    >
      <div className="bio-eyebrow-row">
        <div className="bio-eyebrow-lead">
          <span className="bio-eyebrow-index">{index}</span>
          <span className="bio-eyebrow-dash" aria-hidden="true" />
          <span className="bio-eyebrow-label">{label}</span>
        </div>

        {rightLabel && (
          <div className="bio-eyebrow-meta">
            <span className="bio-eyebrow-right">{rightLabel}</span>
            <svg
              viewBox="0 0 12 12"
              className="bio-eyebrow-glint"
              aria-hidden="true"
            >
              <path
                d="M6 0.75 L7.05 4.95 L11.25 6 L7.05 7.05 L6 11.25 L4.95 7.05 L0.75 6 L4.95 4.95 Z"
                fill="currentColor"
              />
            </svg>
          </div>
        )}
      </div>

      <div className="bio-eyebrow-rule" aria-hidden="true">
        <span className="bio-eyebrow-rule-lead" />
      </div>
    </div>
  );
};

