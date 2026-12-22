'use client';

import { useRef, useState } from 'react';
import TodayPanel from './TodayPanel';
import CalendarPanel from './CalendarPanel';
import InsightsPanel from './InsightsPanel';

const tabs = [
  { id: 'today', label: 'Hari ini' },
  { id: 'calendar', label: 'Kalender' },
  { id: 'insights', label: 'Wawasan' },
];

export default function ProductPreview({ initialTab = 'today' }) {
  const [active, setActive] = useState(initialTab);
  const tabRefs = useRef([]);
  const activeIndex = tabs.findIndex((tab) => tab.id === active);

  function handleTabKeys(event, index) {
    let nextIndex = null;

    if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = tabs.length - 1;

    if (nextIndex === null) return;

    event.preventDefault();
    setActive(tabs[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  }

  return (
    <div className="paper-shadow overflow-hidden rounded-[26px] border border-line bg-paper">
      <div className="flex flex-col items-start gap-1.5 border-b border-line px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-5">
        <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-ink-faint">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-mint-500" />
          Pratinjau ruang kerja
        </span>
        <span className="text-xs font-medium uppercase tracking-[0.14em] text-ink-faint">
          Data contoh
        </span>
      </div>

      <div
        role="tablist"
        aria-label="Pratinjau fitur Kiroku"
        className="grid grid-cols-3 border-b border-line"
      >
        {tabs.map((tab, index) => {
          const selected = active === tab.id;

          return (
            <button
              key={tab.id}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              type="button"
              role="tab"
              id={`preview-tab-${tab.id}`}
              aria-selected={selected}
              aria-controls="preview-panel"
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(tab.id)}
              onKeyDown={(event) => handleTabKeys(event, index)}
              className={`relative px-2 py-3 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-lilac-400 ${
                selected ? 'text-ink' : 'text-ink-faint hover:text-ink'
              }`}
            >
              <span
                className={`mr-1.5 font-display text-xs italic ${
                  selected ? 'text-lilac-600' : 'text-lilac-300'
                }`}
              >
                0{index + 1}
              </span>
              {tab.label}
              {selected && <span className="absolute inset-x-4 bottom-0 h-px bg-ink" />}
            </button>
          );
        })}
      </div>

      <div
        key={active}
        id="preview-panel"
        role="tabpanel"
        aria-labelledby={`preview-tab-${active}`}
        className="preview-panel min-h-[468px] px-4 py-5 sm:px-5"
      >
        {active === 'today' && <TodayPanel />}
        {active === 'calendar' && <CalendarPanel compact />}
        {active === 'insights' && <InsightsPanel />}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-line px-4 py-2.5 text-xs text-ink-faint sm:px-5">
        <span>Coba ganti tab dan pilih tanggal.</span>
        <span className="tabular-nums">
          0{activeIndex + 1} <span className="text-ink-faint">/ 03</span>
        </span>
      </div>
    </div>
  );
}
