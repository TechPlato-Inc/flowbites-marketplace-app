'use client';

import { clsx } from 'clsx';
import { ReactNode } from 'react';

const IMG_FALLBACK = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAwIiBoZWlnaHQ9IjQ1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iODAwIiBoZWlnaHQ9IjQ1MCIgZmlsbD0iI2YxZjVmOSIvPjxyZWN0IHg9IjAiIHk9IjAiIHdpZHRoPSI4MDAiIGhlaWdodD0iNjAiIGZpbGw9IiNlMmU4ZjAiLz48cmVjdCB4PSIzMCIgeT0iMTgiIHdpZHRoPSIxMjAiIGhlaWdodD0iMjQiIHJ4PSIxMiIgZmlsbD0iI2NiZDVlMSIvPjxyZWN0IHg9IjMwIiB5PSI5MCIgd2lkdGg9IjM2MCIgaGVpZ2h0PSIyODAiIHJ4PSI4IiBmaWxsPSIjZTJlOGYwIi8+PHJlY3QgeD0iNDEwIiB5PSI5MCIgd2lkdGg9IjM2MCIgaGVpZ2h0PSIxMzAiIHJ4PSI4IiBmaWxsPSIjZTJlOGYwIi8+PHJlY3QgeD0iNDEwIiB5PSIyNDAiIHdpZHRoPSIxNzAiIGhlaWdodD0iMTMwIiByeD0iOCIgZmlsbD0iI2UyZThmMCIvPjxyZWN0IHg9IjYwMCIgeT0iMjQwIiB3aWR0aD0iMTcwIiBoZWlnaHQ9IjEzMCIgcng9IjgiIGZpbGw9IiNlMmU4ZjAiLz48cmVjdCB4PSIzMCIgeT0iNDAwIiB3aWR0aD0iNzQwIiBoZWlnaHQ9IjI0IiByeD0iNCIgZmlsbD0iI2UyZThmMCIvPjwvc3ZnPg==";

interface CardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
}

export const Card = ({ children, className, hover = true, onClick }: CardProps) => {
  return (
    <div
      className={clsx(
        'border border-neutral-200 rounded-lg bg-white overflow-hidden transition-all duration-200',
        hover && 'hover:shadow-lg hover:scale-[1.02] cursor-pointer',
        onClick && 'cursor-pointer',
        className
      )}
      onClick={onClick}
    >
      {children}
    </div>
  );
};

Card.Image = ({ src, alt, aspectRatio = '16/10', badge }: {
  src: string;
  alt: string;
  aspectRatio?: string;
  badge?: ReactNode;
}) => {
  return (
    <div className="relative overflow-hidden bg-neutral-100" style={{ aspectRatio }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src || IMG_FALLBACK}
        alt={alt}
        className="w-full h-full object-cover"
        onError={(e) => { (e.currentTarget as HTMLImageElement).src = IMG_FALLBACK; }}
      />
      {badge && (
        <div className="absolute top-3 right-3">
          {badge}
        </div>
      )}
    </div>
  );
};

Card.Content = ({ children, className }: { children: ReactNode; className?: string }) => {
  return (
    <div className={clsx('p-4', className)}>
      {children}
    </div>
  );
};

Card.Title = ({ children }: { children: ReactNode }) => {
  return (
    <h3 className="font-semibold text-lg text-neutral-900 mb-2">
      {children}
    </h3>
  );
};

Card.Description = ({ children }: { children: ReactNode }) => {
  return (
    <p className="text-sm text-neutral-500 mb-3">
      {children}
    </p>
  );
};
