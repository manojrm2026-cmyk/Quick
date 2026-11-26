import React from 'react';
import { Link } from 'react-router-dom';

export function Logo({ variant = 'light', customLogoUrl = '', compact = false }) {
  const isDarkBg = variant === 'dark';

  if (customLogoUrl) {
    return (
      <Link to="/" className="inline-flex items-center gap-2.5 group focus:outline-none">
        <img
          src={customLogoUrl}
          alt="QUICK SUPERMARKET"
          className="h-9 w-9 rounded-xl object-cover bg-white p-0.5 shadow-sm"
        />
        <div className="flex flex-col leading-none">
          <span
            className={`font-display font-extrabold tracking-tight ${
              compact ? 'text-base' : 'text-lg sm:text-xl'
            } ${isDarkBg ? 'text-white' : 'text-brand-950'}`}
          >
            QUICK <span className={isDarkBg ? 'text-brand-300' : 'text-brand-600'}>SUPERMARKET</span>
          </span>
          {!compact && (
            <span
              className={`text-[10px] font-medium tracking-wide ${
                isDarkBg ? 'text-brand-200' : 'text-slate-500'
              }`}
            >
              Your Daily Needs, Delivered Fast!
            </span>
          )}
        </div>
      </Link>
    );
  }

  return (
    <Link to="/" className="inline-flex items-center gap-2.5 group focus:outline-none">
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 via-brand-600 to-brand-800 shadow-md ring-1 ring-white/20 transition-transform duration-200 group-hover:scale-105">
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6"
          aria-hidden="true"
        >
          <path
            d="M7 9H10.5L13.2 22.5C13.4 23.4 14.2 24 15.1 24H25.8C26.7 24 27.5 23.4 27.7 22.5L29.5 13.5H12"
            stroke="white"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="15.5" cy="28" r="2" fill="#A7F3D0" />
          <circle cx="25.5" cy="28" r="2" fill="#A7F3D0" />
          <path
            d="M21 7L17.5 13H21.5L19 18.5"
            stroke="#FDE68A"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`font-display font-extrabold tracking-tight ${
            compact ? 'text-base' : 'text-lg sm:text-xl'
          } ${isDarkBg ? 'text-white' : 'text-brand-950'}`}
        >
          QUICK <span className={isDarkBg ? 'text-brand-300' : 'text-brand-600'}>SUPERMARKET</span>
        </span>
        {!compact && (
          <span
            className={`mt-0.5 text-[10px] font-medium tracking-wide ${
              isDarkBg ? 'text-brand-200' : 'text-slate-500'
            }`}
          >
            Your Daily Needs, Delivered Fast!
          </span>
        )}
      </div>
    </Link>
  );
}
