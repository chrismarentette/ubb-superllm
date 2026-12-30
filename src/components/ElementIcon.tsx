import React from 'react';
import { ElementId } from '../game/types';

interface ElementIconProps {
  id: ElementId;
  className?: string;
}

export const ElementIcon: React.FC<ElementIconProps> = ({ id, className = 'w-6 h-6' }) => {
  switch (id) {
    case 'base_weights':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="4" width="16" height="16" rx="2.5" stroke="#22D3EE" strokeWidth="1.75" />
          <circle cx="9" cy="9" r="1.4" fill="#22D3EE" />
          <circle cx="15" cy="9" r="1.4" fill="#F8FAFC" />
          <circle cx="9" cy="15" r="1.4" fill="#F8FAFC" />
          <circle cx="15" cy="15" r="1.4" fill="#22D3EE" />
          <path d="M9 9h6M9 15h6M9 9v6M15 9v6" stroke="#22D3EE" strokeOpacity="0.45" strokeWidth="1.2" />
        </svg>
      );
    case 'quant':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4 18V8h4V4h8v4h4v10H4z" stroke="#FACC15" strokeWidth="1.75" strokeLinejoin="round" />
          <path d="M8 14h2M12 10v4M15 12h1" stroke="#FACC15" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      );
    case 'kv_cache':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="5" width="7" height="6" rx="1.2" stroke="#34D399" strokeWidth="1.75" />
          <rect x="13" y="5" width="7" height="6" rx="1.2" stroke="#34D399" strokeWidth="1.75" fill="#34D399" fillOpacity="0.18" />
          <rect x="4" y="13" width="7" height="6" rx="1.2" stroke="#34D399" strokeWidth="1.75" fill="#34D399" fillOpacity="0.18" />
          <rect x="13" y="13" width="7" height="6" rx="1.2" stroke="#34D399" strokeWidth="1.75" />
        </svg>
      );
    case 'mtp_drafter':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4 12h7M11 12l-3-3M11 12l-3 3" stroke="#A855F7" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M13 8h6M13 12h7M13 16h5" stroke="#22D3EE" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'calibration_data':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M3 18h18" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M4 17c2.5 0 3.8-10 8-10s5.5 10 8 10" stroke="#34D399" strokeWidth="2" strokeLinecap="round" />
          <line x1="12" y1="5" x2="12" y2="18" stroke="#FACC15" strokeWidth="1.25" strokeDasharray="2 2" />
        </svg>
      );
    case 'four_bit_quant':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="4" width="16" height="16" rx="3" stroke="#22D3EE" strokeWidth="1.75" fill="#22D3EE" fillOpacity="0.12" />
          <path d="M8 9v6M8 12h3M11 9v6" stroke="#F8FAFC" strokeWidth="1.7" strokeLinecap="round" />
          <circle cx="15.5" cy="12" r="2.2" stroke="#FACC15" strokeWidth="1.7" />
        </svg>
      );
    case 'one_bit_gremlin':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M6 10l-2-5 5 3h6l5-3-2 5a6 6 0 01-12 0z" stroke="#F87171" strokeWidth="1.75" strokeLinejoin="round" fill="#F87171" fillOpacity="0.16" />
          <path d="M9.5 12h1M13.5 12h1" stroke="#FACC15" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M9.5 16l1.5-1 1 1 1-1 1.5 1" stroke="#F8FAFC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'flash_attention':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M13 2L5 13h6l-1 9 9-11h-6l0-9z" stroke="#22D3EE" strokeWidth="1.75" strokeLinejoin="round" fill="#22D3EE" fillOpacity="0.2" />
        </svg>
      );
    case 'clean_context':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z" stroke="#34D399" strokeWidth="1.75" fill="#34D399" fillOpacity="0.14" />
          <path d="M9 12l2 2 4-4" stroke="#F8FAFC" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'speculative_engine':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M5 17l4-4-4-4M11 17l4-4-4-4" stroke="#A855F7" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M17 17l3-4-3-4" stroke="#22D3EE" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'calibrated_q4':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="8" stroke="#34D399" strokeWidth="1.75" fill="#34D399" fillOpacity="0.1" />
          <path d="M12 4v3M12 17v3M4 12h3M17 12h3" stroke="#34D399" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="12" cy="12" r="2.6" fill="#FACC15" />
        </svg>
      );
    case 'bonsai_quant':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 20v-7M12 13c0-3 3-4 5-4M12 15c0-2-2.5-3-4-3" stroke="#FACC15" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="17" cy="8" r="2.8" fill="#34D399" fillOpacity="0.28" stroke="#34D399" strokeWidth="1.5" />
          <circle cx="7.5" cy="10.5" r="2.3" fill="#34D399" fillOpacity="0.28" stroke="#34D399" strokeWidth="1.5" />
          <circle cx="12" cy="6.5" r="2.6" fill="#22D3EE" fillOpacity="0.28" stroke="#22D3EE" strokeWidth="1.5" />
          <path d="M7 20h10" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'pocket_model':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="6" y="3" width="12" height="18" rx="2.5" stroke="#FACC15" strokeWidth="1.75" fill="#FACC15" fillOpacity="0.1" />
          <line x1="10" y1="17.5" x2="14" y2="17.5" stroke="#22D3EE" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M9.5 9l2.5 2.5L15 8" stroke="#34D399" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'turbo_pipeline':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="3" y="6" width="18" height="12" rx="3" stroke="#A855F7" strokeWidth="1.75" fill="#A855F7" fillOpacity="0.14" />
          <path d="M7 12h10M13 8.5L17 12l-4 3.5" stroke="#22D3EE" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'verified_drafter':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="5" width="16" height="14" rx="2.5" stroke="#22D3EE" strokeWidth="1.75" />
          <path d="M8 12l2.6 2.6L16 9.2" stroke="#34D399" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'homelab_workhorse':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="3" y="4" width="18" height="7" rx="1.5" stroke="#22D3EE" strokeWidth="1.75" fill="#22D3EE" fillOpacity="0.12" />
          <rect x="3" y="13" width="18" height="7" rx="1.5" stroke="#FACC15" strokeWidth="1.75" fill="#FACC15" fillOpacity="0.12" />
          <circle cx="7" cy="7.5" r="1.2" fill="#34D399" />
          <circle cx="7" cy="16.5" r="1.2" fill="#34D399" />
          <path d="M11 7.5h6M11 16.5h6" stroke="#F8FAFC" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'speedrun_stack':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4 17a8 8 0 1116 0" stroke="#FACC15" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M12 15l4.2-4.8" stroke="#A855F7" strokeWidth="2" strokeLinecap="round" />
          <circle cx="12" cy="15.5" r="1.8" fill="#22D3EE" />
        </svg>
      );
    case 'super_llm':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 2.5l2.7 5.5 6.1.9-4.4 4.3 1 6-5.4-2.8-5.4 2.8 1-6-4.4-4.3 6.1-.9L12 2.5z"
            stroke="#A855F7"
            strokeWidth="1.75"
            fill="#22D3EE"
            fillOpacity="0.22"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="11.5" r="2.2" fill="#FACC15" />
        </svg>
      );
    default:
      return null;
  }
};
