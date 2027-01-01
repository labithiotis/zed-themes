import { useEffect, useRef } from 'react';
import { HexAlphaColorPicker } from 'react-colorful';

type Props = { color: string; onChange: (color: string) => void };

/** Dragging changes the color many times per second, so only the color it settles on is passed on. */
export function ColorPicker({ color, onChange }: Props) {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a color set elsewhere is newer than the one waiting
  useEffect(() => () => clearTimeout(timer.current), [color]);

  const onDrag = (value: string) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onChange(value), 25);
  };

  return <HexAlphaColorPicker color={color} onChange={onDrag} />;
}
