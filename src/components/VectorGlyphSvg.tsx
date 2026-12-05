import React, { memo } from 'react';
import { VectorGraphicKey } from '../types/sanadino';

interface VectorGlyphSvgProps {
  vectorKey?: VectorGraphicKey;
  primaryColor: string;
  secondaryColor?: string;
  size?: number;
  className?: string;
}

/**
 * Renders 32+ crisp, bespoke inline SVG legal/business/finance vectors
 * supporting single-color (black/navy/custom) and optional dual-tone palettes.
 */
export const VectorGlyphSvg: React.FC<VectorGlyphSvgProps> = memo(
  ({ vectorKey = 'scales_justice', primaryColor, secondaryColor, size = 44, className = '' }) => {
    const accent = secondaryColor || primaryColor;
    const fillTint = secondaryColor ? `${secondaryColor}24` : `${primaryColor}14`;

    const paths = (): React.ReactNode => {
      switch (vectorKey) {
        case 'scales_justice':
          return (
            <>
              <circle cx="24" cy="7" r="2.3" fill={accent} />
              <path d="M24 9V39M14 39H34M17 42H31" stroke={primaryColor} strokeWidth="2.2" strokeLinecap="round" />
              <path d="M9 14H39" stroke={primaryColor} strokeWidth="2.2" strokeLinecap="round" />
              <path
                d="M9 14L4.5 25.5C4.5 28.5 7 30.5 9 30.5C11 30.5 13.5 28.5 13.5 25.5L9 14Z"
                fill={fillTint}
                stroke={primaryColor}
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              <path
                d="M39 14L34.5 25.5C34.5 28.5 37 30.5 39 30.5C41 30.5 43.5 28.5 43.5 25.5L39 14Z"
                fill={fillTint}
                stroke={primaryColor}
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
            </>
          );
        case 'gavel':
          return (
            <>
              <rect
                x="18"
                y="7"
                width="16"
                height="9"
                rx="2"
                transform="rotate(35 26 11.5)"
                fill={fillTint}
                stroke={primaryColor}
                strokeWidth="2"
              />
              <path d="M23 19L11 31" stroke={accent} strokeWidth="3.2" strokeLinecap="round" />
              <rect x="8" y="36" width="28" height="5" rx="2" fill={fillTint} stroke={primaryColor} strokeWidth="2" />
            </>
          );
        case 'quill_ink':
          return (
            <>
              <path
                d="M39 7C29 9 21 17 18 28L25 30C34 26 39 18 39 7Z"
                fill={fillTint}
                stroke={primaryColor}
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
              <path d="M18 28L12 36" stroke={primaryColor} strokeWidth="2.1" strokeLinecap="round" />
              <path d="M26 33H37L39 41H24L26 33Z" fill={fillTint} stroke={accent} strokeWidth="1.9" strokeLinejoin="round" />
            </>
          );
        case 'scroll_deed':
          return (
            <>
              <path
                d="M12 10H34C36.5 10 38 12 38 14.5V34C38 37 36 39 33 39H11C8.5 39 7 37 7 34.5V14.5C7 12 9 10 12 10Z"
                fill={fillTint}
                stroke={primaryColor}
                strokeWidth="2"
              />
              <path d="M14 18H31M14 24H31M14 30H24" stroke={primaryColor} strokeWidth="1.8" strokeLinecap="round" />
              <circle cx="32" cy="32" r="5" fill={fillTint} stroke={accent} strokeWidth="1.8" />
            </>
          );
        case 'shield_law':
          return (
            <>
              <path
                d="M24 6L39 12V23C39 32.5 32.5 39.5 24 42.5C15.5 39.5 9 32.5 9 23V12L24 6Z"
                fill={fillTint}
                stroke={primaryColor}
                strokeWidth="2.1"
                strokeLinejoin="round"
              />
              <path d="M17 24L22 29L32 18" stroke={accent} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            </>
          );
        case 'pillars':
          return (
            <>
              <path d="M8 15L24 7L40 15H8Z" fill={fillTint} stroke={primaryColor} strokeWidth="2" strokeLinejoin="round" />
              <path d="M13 18V35M24 18V35M35 18V35" stroke={accent} strokeWidth="3.4" strokeLinecap="round" />
              <rect x="8" y="36" width="32" height="5" rx="1.5" fill={fillTint} stroke={primaryColor} strokeWidth="1.9" />
            </>
          );
        case 'law_book':
          return (
            <>
              <path
                d="M11 8H35C36.7 8 38 9.3 38 11V37C38 38.7 36.7 40 35 40H13C10.8 40 9 38.2 9 36V11C9 9.3 10.3 8 11 8Z"
                fill={fillTint}
                stroke={primaryColor}
                strokeWidth="2"
              />
              <path d="M15 8V34H38" stroke={primaryColor} strokeWidth="1.8" />
              <path d="M21 17H32M21 23H30" stroke={accent} strokeWidth="2" strokeLinecap="round" />
            </>
          );
        case 'fingerprint':
          return (
            <>
              <path d="M14 23C14 17.5 18.5 13 24 13C29.5 13 34 17.5 34 23" stroke={primaryColor} strokeWidth="2" strokeLinecap="round" />
              <path d="M18 24C18 20.7 20.7 18 24 18C27.3 18 30 20.7 30 24C30 30 27 35 23 39" stroke={accent} strokeWidth="2" strokeLinecap="round" />
              <path d="M11 27C11 33 15 39 20 41M37 25C37 31 34 36 29 40" stroke={primaryColor} strokeWidth="1.9" strokeLinecap="round" />
              <path d="M24 23V32" stroke={accent} strokeWidth="2" strokeLinecap="round" />
            </>
          );
        case 'contract_pen':
          return (
            <>
              <rect x="9" y="8" width="24" height="32" rx="3" fill={fillTint} stroke={primaryColor} strokeWidth="2" />
              <path d="M14 16H27M14 22H25M14 31C17 29 19 33 23 31" stroke={primaryColor} strokeWidth="1.8" strokeLinecap="round" />
              <path d="M37 18L26 29L25 33L29 32L40 21L37 18Z" fill="#ffffff" stroke={accent} strokeWidth="1.9" strokeLinejoin="round" />
            </>
          );
        case 'arbitration':
          return (
            <>
              <circle cx="17" cy="18" r="6" fill={fillTint} stroke={primaryColor} strokeWidth="2" />
              <circle cx="31" cy="18" r="6" fill={fillTint} stroke={accent} strokeWidth="2" />
              <path d="M9 37C9 31.5 12.6 28 17 28M39 37C39 31.5 35.4 28 31 28M19 38H29" stroke={primaryColor} strokeWidth="2" strokeLinecap="round" />
              <path d="M24 8V15" stroke={accent} strokeWidth="2" strokeLinecap="round" />
            </>
          );
        case 'vault_lock':
          return (
            <>
              <path d="M16 20V15C16 10.6 19.6 7 24 7C28.4 7 32 10.6 32 15V20" stroke={primaryColor} strokeWidth="2.2" strokeLinecap="round" />
              <rect x="10" y="20" width="28" height="20" rx="4" fill={fillTint} stroke={primaryColor} strokeWidth="2.1" />
              <circle cx="24" cy="29" r="3" fill={accent} />
              <path d="M24 32V36" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
            </>
          );
        case 'wax_crest':
          return (
            <>
              <circle cx="24" cy="22" r="13" fill={fillTint} stroke={primaryColor} strokeWidth="2.3" />
              <circle cx="24" cy="22" r="8.5" fill="none" stroke={accent} strokeWidth="1.4" strokeDasharray="3 2" />
              <path d="M18 33L15 42L21 39M30 33L33 42L27 39" stroke={accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </>
          );
        case 'cypress_ornament':
          return (
            <>
              <path d="M24 6C28 14 31 20 31 27C31 32 27.8 36 24 36C20.2 36 17 32 17 27C17 20 20 14 24 6Z" fill={fillTint} stroke={primaryColor} strokeWidth="2" />
              <path d="M24 12V41M13 28C16 29 19 31 24 36C29 31 32 29 35 28" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
            </>
          );
        case 'archive_folder':
          return (
            <>
              <path d="M7 13H19L22 17H41V37C41 38.7 39.7 40 38 40H10C8.3 40 7 38.7 7 37V13Z" fill={fillTint} stroke={primaryColor} strokeWidth="2" strokeLinejoin="round" />
              <path d="M16 27H32M16 32H26" stroke={accent} strokeWidth="2" strokeLinecap="round" />
            </>
          );
        case 'briefcase':
          return (
            <>
              <path d="M17 14V10C17 8.9 17.9 8 19 8H29C30.1 8 31 8.9 31 10V14" stroke={primaryColor} strokeWidth="2" />
              <rect x="7" y="14" width="34" height="24" rx="4" fill={fillTint} stroke={primaryColor} strokeWidth="2" />
              <path d="M7 24H41" stroke={accent} strokeWidth="1.9" />
              <rect x="21" y="22" width="6" height="4" rx="1" fill={accent} />
            </>
          );
        case 'handshake':
          return (
            <>
              <path d="M7 20L15 13L22 19L30 13L41 21L35 29L27 23L19 31L12 26L7 20Z" fill={fillTint} stroke={primaryColor} strokeWidth="2" strokeLinejoin="round" />
              <path d="M17 33L22 37M23 30L28 34M29 27L33 30" stroke={accent} strokeWidth="2" strokeLinecap="round" />
            </>
          );
        case 'coins':
          return (
            <>
              <ellipse cx="20" cy="15" rx="11" ry="5" fill={fillTint} stroke={primaryColor} strokeWidth="2" />
              <path d="M9 15V29C9 31.8 13.9 34 20 34C26.1 34 31 31.8 31 29V15" stroke={primaryColor} strokeWidth="2" />
              <path d="M9 22C9 24.8 13.9 27 20 27C26.1 27 31 24.8 31 22" stroke={accent} strokeWidth="1.8" />
              <circle cx="33" cy="31" r="7" fill="#ffffff" stroke={accent} strokeWidth="2" />
            </>
          );
        case 'invoice_doc':
          return (
            <>
              <path d="M11 7H37V41L32 38L27 41L22 38L17 41L11 38V7Z" fill={fillTint} stroke={primaryColor} strokeWidth="2" strokeLinejoin="round" />
              <path d="M16 15H32M16 21H32M16 27H26" stroke={primaryColor} strokeWidth="1.9" strokeLinecap="round" />
              <path d="M28 28L31 31L36 25" stroke={accent} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
            </>
          );
        case 'check_sayadi':
          return (
            <>
              <rect x="6" y="13" width="36" height="22" rx="3" fill={fillTint} stroke={primaryColor} strokeWidth="2" />
              <path d="M11 20H27M11 26H21" stroke={primaryColor} strokeWidth="1.9" strokeLinecap="round" />
              <circle cx="33" cy="24" r="4.5" stroke={accent} strokeWidth="1.8" />
            </>
          );
        case 'vat_percent':
          return (
            <>
              <rect x="9" y="9" width="30" height="30" rx="6" fill={fillTint} stroke={primaryColor} strokeWidth="2" />
              <circle cx="18" cy="18" r="3" stroke={accent} strokeWidth="2" />
              <circle cx="30" cy="30" r="3" stroke={accent} strokeWidth="2" />
              <path d="M31 17L17 31" stroke={primaryColor} strokeWidth="2.2" strokeLinecap="round" />
            </>
          );
        case 'code_bracket':
          return (
            <>
              <rect x="7" y="10" width="34" height="28" rx="4" fill={fillTint} stroke={primaryColor} strokeWidth="2" />
              <path d="M18 19L13 24L18 29M30 19L35 24L30 29M26 17L22 31" stroke={accent} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
            </>
          );
        case 'globe_web':
          return (
            <>
              <circle cx="24" cy="24" r="15" fill={fillTint} stroke={primaryColor} strokeWidth="2" />
              <ellipse cx="24" cy="24" rx="7" ry="15" stroke={accent} strokeWidth="1.7" />
              <path d="M9 24H39M12 16H36M12 32H36" stroke={primaryColor} strokeWidth="1.6" />
            </>
          );
        case 'building_corp':
          return (
            <>
              <rect x="10" y="9" width="20" height="31" rx="2" fill={fillTint} stroke={primaryColor} strokeWidth="2" />
              <path d="M30 19H38V40H30" stroke={accent} strokeWidth="2" strokeLinejoin="round" />
              <path d="M16 15H18M22 15H24M16 21H18M22 21H24M16 27H18M22 27H24M18 40V33H22V40" stroke={primaryColor} strokeWidth="2" strokeLinecap="round" />
            </>
          );
        case 'house_key':
          return (
            <>
              <path d="M8 21L24 9L40 21V39H8V21Z" fill={fillTint} stroke={primaryColor} strokeWidth="2" strokeLinejoin="round" />
              <circle cx="20" cy="28" r="3.5" stroke={accent} strokeWidth="2" />
              <path d="M23.5 28H33V31M30 28V31" stroke={accent} strokeWidth="2" strokeLinecap="round" />
            </>
          );
        case 'car_key':
          return (
            <>
              <path d="M9 24L13 15H35L39 24V34H9V24Z" fill={fillTint} stroke={primaryColor} strokeWidth="2" strokeLinejoin="round" />
              <circle cx="15" cy="34" r="3.5" fill="#ffffff" stroke={accent} strokeWidth="2" />
              <circle cx="33" cy="34" r="3.5" fill="#ffffff" stroke={accent} strokeWidth="2" />
              <path d="M14 23H34" stroke={primaryColor} strokeWidth="1.8" strokeLinecap="round" />
            </>
          );
        case 'calendar_due':
          return (
            <>
              <rect x="8" y="11" width="32" height="29" rx="4" fill={fillTint} stroke={primaryColor} strokeWidth="2" />
              <path d="M16 7V14M32 7V14M8 19H40" stroke={primaryColor} strokeWidth="2" strokeLinecap="round" />
              <path d="M17 28L22 33L31 24" stroke={accent} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
            </>
          );
        case 'phone_verified':
          return (
            <>
              <rect x="13" y="7" width="22" height="34" rx="4" fill={fillTint} stroke={primaryColor} strokeWidth="2" />
              <path d="M21 11H27" stroke={primaryColor} strokeWidth="1.8" strokeLinecap="round" />
              <path d="M18 24L22 28L30 19" stroke={accent} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </>
          );
        case 'signature_nib':
          return (
            <>
              <path d="M24 7L35 23L29 36H19L13 23L24 7Z" fill={fillTint} stroke={primaryColor} strokeWidth="2" strokeLinejoin="round" />
              <path d="M24 7V21" stroke={accent} strokeWidth="1.8" />
              <circle cx="24" cy="23" r="2.5" fill={accent} />
              <path d="M12 40H36" stroke={primaryColor} strokeWidth="2" strokeLinecap="round" />
            </>
          );
        case 'award_star':
          return (
            <>
              <circle cx="24" cy="19" r="12" fill={fillTint} stroke={primaryColor} strokeWidth="2" />
              <polygon
                points="24,11 26.5,16.5 32.5,17 28,21 29.3,27 24,23.8 18.7,27 20,21 15.5,17 21.5,16.5"
                fill={accent}
              />
              <path d="M18 30L15 41L24 37L33 41L30 30" stroke={accent} strokeWidth="2" strokeLinejoin="round" />
            </>
          );
        case 'truck_delivery':
          return (
            <>
              <rect x="6" y="14" width="23" height="17" rx="2" fill={fillTint} stroke={primaryColor} strokeWidth="2" />
              <path d="M29 19H37L42 25V31H29V19Z" fill={fillTint} stroke={primaryColor} strokeWidth="2" strokeLinejoin="round" />
              <circle cx="14" cy="34" r="3.5" fill="#ffffff" stroke={accent} strokeWidth="2" />
              <circle cx="35" cy="34" r="3.5" fill="#ffffff" stroke={accent} strokeWidth="2" />
            </>
          );
        case 'chart_growth':
          return (
            <>
              <path d="M8 38H40" stroke={primaryColor} strokeWidth="2" strokeLinecap="round" />
              <rect x="11" y="25" width="6" height="13" rx="1" fill={fillTint} stroke={primaryColor} strokeWidth="1.8" />
              <rect x="21" y="19" width="6" height="19" rx="1" fill={fillTint} stroke={primaryColor} strokeWidth="1.8" />
              <rect x="31" y="12" width="6" height="26" rx="1" fill={fillTint} stroke={accent} strokeWidth="1.8" />
            </>
          );
        case 'user_verified':
        default:
          return (
            <>
              <circle cx="21" cy="15" r="7" fill={fillTint} stroke={primaryColor} strokeWidth="2" />
              <path d="M8 38C8 30.5 13.8 26 21 26C25 26 28.5 27.5 30.8 30" stroke={primaryColor} strokeWidth="2" strokeLinecap="round" />
              <path d="M29 34L33 38L41 29" stroke={accent} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </>
          );
      }
    };

    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        className={`shrink-0 ${className}`}
      >
        {paths()}
      </svg>
    );
  }
);

VectorGlyphSvg.displayName = 'VectorGlyphSvg';
