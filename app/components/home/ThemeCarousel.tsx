import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from '~/components/ui/button';
import type { ThemeSummary, ThemeVariant } from '~/types';

type Props = { theme: ThemeSummary; eager: boolean };

export function ThemeCarousel({ theme, eager }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [slide, setSlide] = useState(0);
  const lastSlide = theme.variants.length - 1;

  const scrollBySlides = (count: number) => {
    const track = trackRef.current;
    track?.scrollBy({ left: count * track.clientWidth, behavior: 'smooth' });
  };

  return (
    <div className="theme-carousel">
      <div
        ref={trackRef}
        className="theme-track"
        onScroll={({ currentTarget }) => setSlide(Math.round(currentTarget.scrollLeft / currentTarget.clientWidth))}
      >
        {theme.variants.map((variant, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: variant names can repeat and their order never changes
          <ThemeSlide key={`${variant.name}-${index}`} theme={theme} variant={variant} eager={eager && index === 0} />
        ))}
      </div>
      {lastSlide > 0 && (
        <>
          <Button
            variant="outline"
            size="icon"
            className="absolute top-1/2 left-2 size-7 -translate-y-1/2 rounded-full"
            aria-label="Previous slide"
            disabled={slide === 0}
            onClick={() => scrollBySlides(-1)}
          >
            <ArrowLeft />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="absolute top-1/2 right-2 size-7 -translate-y-1/2 rounded-full"
            aria-label="Next slide"
            disabled={slide === lastSlide}
            onClick={() => scrollBySlides(1)}
          >
            <ArrowRight />
          </Button>
        </>
      )}
    </div>
  );
}

function ThemeSlide({ theme, variant, eager }: Props & { variant: ThemeVariant }) {
  const name = encodeURIComponent(variant.name);
  const id = encodeURIComponent(theme.id);

  return (
    <a
      href={`/themes/${id}?name=${name}`}
      className={variant.appearance === 'dark' ? 'theme-slide theme-slide-dark' : 'theme-slide'}
      aria-label={`Preview ${variant.name} theme`}
      style={{ '--theme-background': variant.background ?? 'transparent' }}
    >
      {/* `v` changes the URL when a theme is updated, so previews can be cached for a week. */}
      <img
        width="460"
        height="330"
        src={`/themes/preview.svg?id=${id}&name=${name}&v=${encodeURIComponent(theme.versionHash)}`}
        alt={`${variant.name} preview`}
        loading={eager ? 'eager' : 'lazy'}
      />
    </a>
  );
}
