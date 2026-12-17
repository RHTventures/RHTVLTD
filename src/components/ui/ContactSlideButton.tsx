/*
 * From Uiverse.io by eraly_2449 - https://uiverse.io/eraly_2449/ancient-bulldog-23
 * MIT License, Copyright (c) eraly_2449 (METEORA)
 */

import React from 'react';
import { Link } from 'react-router-dom';

export interface ContactSlideButtonProps {
  children?: React.ReactNode;
  to?: string;
  onClick?: React.MouseEventHandler<HTMLElement>;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
  ariaLabel?: string;
  active?: boolean;
}

const BASE_BUTTON_CLASSES =
  'cursor-pointer relative py-2 rounded-full min-w-[8.75rem] min-h-[2.92rem] group max-w-full items-center justify-start border transition-all duration-[0.8s] ease-[cubic-bezier(0.510,0.026,0.368,1.016)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8FB8AE]';

export const ContactSlideButton: React.FC<ContactSlideButtonProps> = ({
  children = 'Contacts',
  to,
  onClick,
  className = '',
  type = 'button',
  ariaLabel,
  active = false,
}) => {
  const hasDisplayUtility =
    /\b(?:hidden|block|inline-block|inline|flex|inline-flex|grid|inline-grid)\b/.test(
      className,
    );

  // Midnight Fern brand dark-green palette (#0A1412, #17322E, #27524B, #4D7B73, #8FB8AE, #DCEBE6)
  const surfaceClass = active
    ? 'bg-gradient-to-r from-[#1F443E] via-[#27524B] to-[#32645B] border-[#8FB8AE]/80 shadow-[0_0_26px_-4px_rgba(143,184,174,0.45),inset_0_1px_0_rgba(220,235,230,0.34)]'
    : 'bg-[#122622]/92 border-[#4D7B73]/50 shadow-[inset_1px_2px_6px_rgba(4,10,9,0.78),0_8px_20px_-10px_rgba(4,10,9,0.75)] hover:bg-[#27524B] hover:border-[#8FB8AE]/75 hover:shadow-[0_0_24px_-4px_rgba(143,184,174,0.38),inset_0_1px_0_rgba(220,235,230,0.3)]';

  const combinedClassName = `${hasDisplayUtility ? '' : 'flex '}${BASE_BUTTON_CLASSES} ${surfaceClass}${
    className ? ` ${className}` : ''
  }`;

  const content = (
    <>
      <span
        aria-hidden="true"
        className="absolute flex px-1 py-0.5 justify-start items-center inset-0"
      >
        <span
          className={`block ${
            active ? 'w-full' : 'w-[0%] group-hover:w-full'
          } transition-all duration-[1s] ease-[cubic-bezier(0.510,0.026,0.368,1.016)]`}
        />
        <span
          className={`rounded-full shrink-0 flex justify-center items-center h-full aspect-square ${
            active
              ? 'bg-[#0A1412] ring-1 ring-[#8FB8AE]/55 shadow-[inset_1px_-1px_3px_0_#040a09]'
              : 'bg-gradient-to-br from-[#8FB8AE] via-[#5E9186] to-[#4D7B73] shadow-[inset_1px_-1px_3px_0_rgba(10,20,18,0.85)] group-hover:bg-[#0A1412] group-hover:bg-none group-hover:ring-1 group-hover:ring-[#8FB8AE]/55'
          } transition-all duration-[1s] ease-[cubic-bezier(0.510,0.026,0.368,1.016)]`}
        >
          <span
            className={`block size-[0.8rem] ${
              active
                ? 'text-[#DCEBE6] -rotate-45'
                : 'text-[#0A1412] rotate-0 group-hover:text-[#DCEBE6] group-hover:-rotate-45'
            } transition-all duration-[1s] ease-[cubic-bezier(0.510,0.026,0.368,1.016)]`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 16 16"
              height="100%"
              width="100%"
            >
              <path
                fill="currentColor"
                d="M12.175 9H0V7H12.175L6.575 1.4L8 0L16 8L8 16L6.575 14.6L12.175 9Z"
              />
            </svg>
          </span>
        </span>
      </span>
      <span
        className={`block whitespace-nowrap text-sm font-medium tracking-[0.015em] ${
          active
            ? 'pl-[1.15rem] pr-[3.45rem] text-[#DCEBE6]'
            : 'pl-[3.45rem] pr-[1.15rem] group-hover:pl-[1.15rem] group-hover:pr-[3.45rem] text-[#DCEBE6] group-hover:text-[#DCEBE6]'
        } transition-all duration-[1s] ease-[cubic-bezier(0.510,0.026,0.368,1.016)]`}
      >
        {children}
      </span>
    </>
  );

  if (to) {
    return (
      <Link
        to={to}
        onClick={onClick}
        aria-label={ariaLabel}
        aria-current={active ? 'page' : undefined}
        data-active={active ? 'true' : 'false'}
        className={combinedClassName}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      aria-label={ariaLabel}
      aria-pressed={active || undefined}
      data-active={active ? 'true' : 'false'}
      className={combinedClassName}
    >
      {content}
    </button>
  );
};
