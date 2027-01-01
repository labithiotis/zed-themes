import { type ReactNode, useId } from 'react';
import { useTheme, useThemeStore } from '~/providers/theme';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger } from '../ui/select';

export function SideHeader({ edit }: { edit: boolean }) {
  return <div className="flex flex-col gap-1.5 p-2">{edit ? <EditHeader /> : <ViewHeader />}</div>;
}

function ViewHeader() {
  const name = useThemeStore((s) => s.themeFamily?.name);

  return (
    <>
      <Label className="truncate">{name}</Label>
      <ThemeSelect className="w-full" />
    </>
  );
}

function EditHeader() {
  const familyId = useId();
  const nameId = useId();
  const theme = useTheme();
  const familyName = useThemeStore((s) => s.themeFamily?.name);
  const setFamilyName = useThemeStore((s) => s.setThemeFamilyName);
  const setThemeName = useThemeStore((s) => s.setThemeName);
  const setAppearance = useThemeStore((s) => s.setThemeAppearance);
  const setBackgroundAppearance = useThemeStore((s) => s.setThemeBackgroundAppearance);
  const addTheme = useThemeStore((s) => s.addTheme);

  return (
    <>
      <Field id={familyId} label="Theme family name">
        <div className="flex gap-1.5">
          <NameInput id={familyId} value={familyName} placeholder="Theme family name" onChange={setFamilyName} />
          <ThemeSelect className="flex-1 overflow-hidden" />
          <Button size="xs" onClick={addTheme} title="Add a new theme">
            Add theme
          </Button>
        </div>
      </Field>
      <div className="flex w-full items-center gap-1">
        <Field id={nameId} label="Selected theme">
          <NameInput id={nameId} value={theme?.name} placeholder="Theme name" onChange={setThemeName} />
        </Field>
        <OptionSelect
          label="Appearance"
          title="Set theme appearance is for dark or light mode"
          value={theme?.appearance ?? 'light'}
          options={['light', 'dark']}
          onChange={setAppearance}
        />
        <OptionSelect
          label="Background"
          title="Set background appearance"
          value={theme?.style['background.appearance'] ?? 'opaque'}
          options={['opaque', 'blurred', 'transparent']}
          onChange={setBackgroundAppearance}
        />
      </div>
    </>
  );
}

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="grid flex-1 items-center gap-1">
      <Label htmlFor={id} className="font-light opacity-60">
        {label}
      </Label>
      {children}
    </div>
  );
}

type NameInputProps = {
  id: string;
  value?: string;
  placeholder: string;
  onChange: (value: string) => void;
};

function NameInput({ id, value = 'loading...', placeholder, onChange }: NameInputProps) {
  return (
    <Input
      type="text"
      id={id}
      value={value}
      className="min-w-0 flex-1 truncate"
      placeholder={placeholder}
      onChange={(event) => onChange(event.currentTarget.value)}
      autoComplete="off"
      data-1p-ignore
    />
  );
}

function ThemeSelect({ className }: { className: string }) {
  const theme = useTheme();
  const themes = useThemeStore((s) => s.themeFamily?.themes);
  const themeIndex = useThemeStore((s) => s.themeIndex);
  const setIndex = useThemeStore((s) => s.setThemeIndex);

  return (
    <Select onValueChange={(index) => setIndex(Number(index))} value={themeIndex?.toString() ?? ''}>
      <SelectTrigger className={className} aria-label="Select theme">
        <span className="truncate">{theme?.name ?? 'Select theme'}</span>
      </SelectTrigger>
      <SelectContent>
        {themes?.map(({ name }, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: names can repeat while editing
          <SelectItem key={`${name}-${index}`} value={`${index}`}>
            {name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

type OptionSelectProps<T extends string> = {
  label: string;
  title: string;
  value: NoInfer<T>;
  options: T[];
  onChange: (value: T) => void;
};

function OptionSelect<T extends string>({ label, title, value, options, onChange }: OptionSelectProps<T>) {
  const id = useId();

  return (
    <Field id={id} label={label}>
      <Select onValueChange={onChange} value={value}>
        <SelectTrigger id={id} title={title} className="flex-1 overflow-hidden">
          {value}
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}
