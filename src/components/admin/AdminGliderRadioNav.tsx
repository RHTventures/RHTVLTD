/*
 * From Uiverse.io by Smit-Prajapati - https://uiverse.io/Smit-Prajapati/quick-panther-98
 * MIT License, Copyright (c) Smit-Prajapati (Smit Prajapati)
 */

import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { computeFallbackGliderPosition, type GliderPosition } from './adminGliderModel';
import '../../styles/adminGliderRadio.css';

export interface AdminGliderNavItem {
  id: string;
  label: string;
  group: string;
  icon: React.ComponentType<{ className?: string }>;
}

export interface AdminGliderNavGroup {
  group: string;
  items: AdminGliderNavItem[];
}

export interface AdminGliderRadioNavProps {
  groupedNav: AdminGliderNavGroup[];
  activeId: string;
  onSelect: (tabId: string) => void;
  sidebarCollapsed: boolean;
  unreadBadgeLabel: string | null;
}

export const AdminGliderRadioNav: React.FC<AdminGliderRadioNavProps> = ({
  groupedNav,
  activeId,
  onSelect,
  sidebarCollapsed,
  unreadBadgeLabel,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const labelRefs = useRef<Record<string, HTMLLabelElement | null>>({});

  const visibleIds = useMemo(
    () => groupedNav.flatMap((section) => section.items.map((item) => item.id)),
    [groupedNav]
  );

  const [glider, setGlider] = useState<GliderPosition>(() =>
    computeFallbackGliderPosition(visibleIds, activeId, 42)
  );

  // Measure the exact active <label> position so the glider aligns cleanly across
  // all 15 menu items, group headings, search filtering, and collapsed rail toggles.
  useLayoutEffect(() => {
    const syncPosition = () => {
      const activeLabel = labelRefs.current[activeId];
      const container = containerRef.current;
      if (!activeLabel || !container) {
        setGlider(computeFallbackGliderPosition(visibleIds, activeId, 42));
        return;
      }
      setGlider({
        top: activeLabel.offsetTop,
        height: activeLabel.offsetHeight || 42,
        visible: true,
      });
    };

    syncPosition();

    const container = containerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(syncPosition);
    ro.observe(container);
    return () => ro.disconnect();
  }, [activeId, visibleIds, sidebarCollapsed]);

  const containerStyle = {
    '--adm-glider-y': `${glider.top}px`,
    '--adm-glider-h': `${glider.height}px`,
  } as React.CSSProperties;

  return (
    <div
      ref={containerRef}
      role="radiogroup"
      aria-label="Admin CMS modules"
      data-collapsed={sidebarCollapsed ? 'true' : 'false'}
      data-active-tab={activeId}
      className="adm-glider-radio"
      style={containerStyle}
    >
      {groupedNav.map((section, groupIdx) => (
        <React.Fragment key={section.group}>
          {!sidebarCollapsed && groupIdx > 0 && (
            <p className="adm-glider-group-heading" aria-hidden="true">
              {section.group}
            </p>
          )}
          {section.items.map((entry) => {
            const Icon = entry.icon;
            const isActive = activeId === entry.id;
            const inputId = `admin-nav-radio-${entry.id}`;
            const showUnreadBadge = entry.id === 'enquiries' && Boolean(unreadBadgeLabel);

            return (
              <React.Fragment key={entry.id}>
                <input
                  id={inputId}
                  name="admin-cms-nav-radio"
                  type="radio"
                  checked={isActive}
                  onChange={() => onSelect(entry.id)}
                  className="adm-glider-input"
                />
                <label
                  ref={(el) => {
                    labelRefs.current[entry.id] = el;
                  }}
                  htmlFor={inputId}
                  title={sidebarCollapsed ? entry.label : undefined}
                  className={`adm-glider-label ${
                    sidebarCollapsed
                      ? 'px-3 lg:px-0 lg:justify-center justify-between'
                      : 'px-3 justify-between'
                  }`}
                >
                  <span
                    className={`flex items-center min-w-0 ${
                      sidebarCollapsed ? 'gap-3 lg:gap-0' : 'gap-3'
                    }`}
                  >
                    <Icon className="adm-glider-icon" />
                    <span
                      className={`text-[13px] truncate ${
                        isActive ? 'font-medium' : 'font-normal'
                      } ${sidebarCollapsed ? 'lg:hidden' : ''}`}
                    >
                      {entry.label}
                    </span>
                  </span>

                  {showUnreadBadge && (
                    <>
                      <span
                        className={`adm-glider-badge shrink-0 ${
                          sidebarCollapsed ? 'lg:hidden' : ''
                        }`}
                      >
                        {unreadBadgeLabel}
                      </span>
                      {sidebarCollapsed && (
                        <span
                          className="hidden lg:block adm-glider-rail-dot"
                          aria-hidden="true"
                        />
                      )}
                    </>
                  )}
                </label>
              </React.Fragment>
            );
          })}
        </React.Fragment>
      ))}

      <div className="adm-glider-track" aria-hidden="true">
        <div
          className="adm-glider-bar"
          data-testid="admin-nav-glider"
          style={{ opacity: glider.visible ? 1 : 0 }}
        />
      </div>
    </div>
  );
};
