import {useState} from 'react';
import {Trees} from 'lucide-react';

interface BrandMarkProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export function BrandMark({size = 'md', className = ''}: BrandMarkProps) {
  const sizeClasses = {
    sm: 'h-9 w-9 rounded-xl',
    md: 'h-11 w-11 rounded-2xl',
    lg: 'h-16 w-16 rounded-[20px]',
    xl: 'h-20 w-20 rounded-[24px]',
  }[size];

  const iconSizes = {
    sm: 'h-5 w-5',
    md: 'h-6 w-6',
    lg: 'h-10 w-10',
    xl: 'h-12 w-12',
  }[size];

  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center bg-gradient-to-br from-[#1DB954] to-[#0E833B] shadow-md shadow-[#158D43]/25 ${sizeClasses} ${className}`}
      aria-hidden="true"
    >
      {/* Signature botanical circuit tree mark inspired by Bog' Ustasi AI */}
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className={iconSizes}
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M32 54V22M32 42L21 31M32 39L43 28M32 31L24 23M32 31L40 22"
          stroke="white"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <circle cx="32" cy="14" r="4" fill="white" />
        <circle cx="20" cy="20" r="3.4" fill="white" />
        <circle cx="44" cy="19" r="3.4" fill="white" />
        <circle cx="15" cy="30" r="3.5" fill="white" />
        <circle cx="49" cy="29" r="3.5" fill="white" />
        <circle cx="22" cy="40" r="3" fill="white" fillOpacity="0.92" />
        <circle cx="42" cy="39" r="3" fill="white" fillOpacity="0.92" />
        <circle cx="24" cy="14" r="2.2" fill="white" fillOpacity="0.85" />
        <circle cx="40" cy="13" r="2.2" fill="white" fillOpacity="0.85" />
        <circle cx="14" cy="22" r="2.2" fill="white" fillOpacity="0.85" />
        <circle cx="50" cy="22" r="2.2" fill="white" fillOpacity="0.85" />
        <path
          d="M25 54H39"
          stroke="white"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({src, alt, className = '', fallbackLabel}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#E4F4E8] via-[#F2F9F3] to-[#D4ECD9] text-[#127036] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Trees className="h-8 w-8 opacity-70" />
        {fallbackLabel && (
          <span className="mt-1.5 px-2 text-center text-xs font-medium opacity-80">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
