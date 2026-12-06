import React from 'react';

interface BrandLogoProps {
  showParent?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function BrandLogo({ showParent = true, size = 'md', className = '' }: BrandLogoProps) {
  const heightClass = size === 'sm' ? 'h-8' : size === 'lg' ? 'h-14' : 'h-10';
  const parentHeight = size === 'sm' ? 'h-5' : size === 'lg' ? 'h-8' : 'h-6';

  return (
    <div className={`inline-flex items-center gap-3 shrink-0 ${className}`}>
      <img
        src="/assets/logos/maahavira-gold-logo.png"
        alt="Maahavira Gold Logo"
        className={`${heightClass} w-auto object-contain select-none`}
      />
      {showParent && (
        <div className="hidden sm:flex flex-col leading-tight border-l border-[#E8E4DC] pl-3">
          <span className="text-[10px] tracking-wider uppercase text-[#737373]">By</span>
          <img
            src="/assets/logos/saroj-metal-logo.png"
            alt="Saroj Metal"
            className={`${parentHeight} w-auto object-contain select-none`}
          />
        </div>
      )}
    </div>
  );
}
