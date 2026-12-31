import type { MouseEventHandler } from 'react';
import { IoIosCloseCircleOutline } from 'react-icons/io';
import { cn } from '~/utils';

interface TokenInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  onClear?: MouseEventHandler<HTMLButtonElement>;
}

export function TokenInput({ onClear, ...props }: TokenInputProps) {
  return (
    <div className="group/token-input relative w-full">
      <input {...props} className={cn('peer w-full pr-10', props.className)} />
      {!props.disabled && !!props.value && (
        <button
          type="button"
          className="opaccity-80 peer-focus:opaccity-100 text-muted-foreground hover:text-primary absolute top-1/2 right-1 hidden -translate-y-1/2 group-hover/token-input:block"
          onClick={onClear}
        >
          <IoIosCloseCircleOutline />
        </button>
      )}
    </div>
  );
}
