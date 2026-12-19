import { useState } from 'react';
import {
  Building2,
  Car,
  Coffee,
  Headphones,
  Package,
  Shirt,
  Sparkles,
  Watch,
} from 'lucide-react';
import type { ArtworkConfig, Product } from '../types/marketplace';

interface ProductArtworkProps {
  product: Product;
  imageIndex?: number;
  className?: string;
}

function EditorialTile({ artwork }: { artwork: ArtworkConfig }) {
  const iconProps = {
    className: 'w-14 h-14 stroke-[1.25]',
    style: { color: artwork.accent },
  };

  const renderGlyph = () => {
    switch (artwork.variant) {
      case 'headphones':
        return <Headphones {...iconProps} />;
      case 'jacket':
        return <Shirt {...iconProps} />;
      case 'car':
        return <Car {...iconProps} />;
      case 'skincare':
        return <Sparkles {...iconProps} />;
      case 'apartment':
        return <Building2 {...iconProps} />;
      case 'watch':
        return <Watch {...iconProps} />;
      case 'espresso':
        return <Coffee {...iconProps} />;
      default:
        return <Package {...iconProps} />;
    }
  };

  return (
    <div
      className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden p-6 select-none"
      style={{
        background: `linear-gradient(145deg, ${artwork.bgFrom} 0%, ${artwork.bgTo} 100%)`,
      }}
    >
      <div
        className="pointer-events-none absolute inset-4 border border-black/8"
        aria-hidden="true"
      />
      <div className="mb-3 flex h-24 w-24 items-center justify-center rounded-full bg-white/55 shadow-xs">
        {renderGlyph()}
      </div>
      <span
        className="font-display text-base font-semibold tracking-tight"
        style={{ color: artwork.accent }}
      >
        {artwork.label}
      </span>
      <span className="mt-0.5 text-xs text-ink-secondary">{artwork.sublabel}</span>
    </div>
  );
}

export function ProductArtwork({
  product,
  imageIndex = 0,
  className = '',
}: ProductArtworkProps) {
  const [errored, setErrored] = useState(false);
  const src = product.images[imageIndex];

  if (src && !errored) {
    return (
      <img
        src={src}
        alt={product.title}
        referrerPolicy="no-referrer"
        onError={() => setErrored(true)}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  return (
    <EditorialTile
      artwork={
        product.artwork ?? {
          variant: 'watch',
          bgFrom: '#ECEFF1',
          bgTo: '#DDE2E6',
          accent: '#1F2937',
          label: product.category,
          sublabel: product.condition,
        }
      }
    />
  );
}
