import { Select, SelectContent, SelectItem, SelectTrigger } from '~/components/ui/select';
import { languages, useLanguage } from '~/providers/language';

export function LanguageSelect() {
  const language = useLanguage((s) => s.language);
  const setLanguage = useLanguage((s) => s.setLanguage);

  return (
    <Select onValueChange={setLanguage} value={language}>
      <SelectTrigger className="flex-1" data-testid="preview-language" aria-label="Theme preview language">
        <span className="truncate">{languages[language]}</span>
      </SelectTrigger>
      <SelectContent>
        {Object.entries(languages).map(([value, label]) => (
          <SelectItem key={value} value={value} data-testid={`preview-language-${value}`}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
