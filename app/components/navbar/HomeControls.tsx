import { getRouteApi } from '@tanstack/react-router';
import { Search } from 'lucide-react';
import { type ChangeEvent, useEffect, useMemo, useState } from 'react';
import { orderOptions, type ThemeOrder } from '~/components/home/themeList';
import { Input } from '~/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger } from '~/components/ui/select';
import { debounce } from '~/utils/debounce';

const route = getRouteApi('/');

// A fixed time zone keeps the server and browser output identical.
const shortDate = new Intl.DateTimeFormat('en-gb', { dateStyle: 'short', timeZone: 'UTC' });
const longDate = new Intl.DateTimeFormat('en-gb', { dateStyle: 'short', timeStyle: 'short', timeZone: 'UTC' });

export function HomeControls() {
  return (
    <div className="flex flex-1 items-center gap-1">
      <SearchInput />
      <OrderSelect />
      <LastSynced />
    </div>
  );
}

function SearchInput() {
  const navigate = route.useNavigate();
  const { search = '' } = route.useSearch();
  const [term, setTerm] = useState(search);

  const updateUrl = useMemo(
    () =>
      debounce((value: string) => {
        navigate({ search: (prev) => ({ ...prev, search: value || undefined }), replace: true, resetScroll: false });
      }, 150),
    [navigate],
  );

  // Follow the URL when it changes elsewhere, such as the logo link or the back button.
  useEffect(() => setTerm(search), [search]);

  const onChange = ({ target }: ChangeEvent<HTMLInputElement>) => {
    setTerm(target.value);
    updateUrl(target.value);
  };

  return (
    <div className="relative flex-1 md:flex-none">
      <Search className="text-muted-foreground absolute left-2 h-full w-4" />
      <Input
        type="search"
        value={term}
        placeholder="Search"
        aria-label="Search themes"
        className="bg-background w-full rounded-lg py-1 pl-8 md:w-50 lg:w-84"
        onChange={onChange}
        data-testid="search-input"
      />
    </div>
  );
}

function OrderSelect() {
  const navigate = route.useNavigate();
  const { order = 'relative' } = route.useSearch();

  const onChange = (value: ThemeOrder) => {
    navigate({ search: (prev) => ({ ...prev, order: value === 'relative' ? undefined : value }) });
  };

  return (
    <Select value={order} onValueChange={onChange}>
      <SelectTrigger
        className="border border-transparent bg-transparent hover:bg-neutral-200 dark:hover:bg-neutral-800"
        aria-label="Sort by"
      >
        <span className="truncate">
          <span className="text-muted-foreground hidden md:inline-block">Sort by:&nbsp;</span>
          {orderOptions[order]}
        </span>
      </SelectTrigger>
      <SelectContent>
        {Object.entries(orderOptions).map(([value, label]) => (
          <SelectItem key={value} value={value} data-testid={`order-select-${value}`}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function LastSynced() {
  const { lastSynced } = route.useLoaderData();
  if (!lastSynced) return null;

  return (
    <span
      className="text-muted-foreground hidden text-xs whitespace-nowrap lg:inline-block"
      title={`Last synced official Zed Themes on ${longDate.format(lastSynced)} UTC`}
    >
      Synced on {shortDate.format(lastSynced)}
    </span>
  );
}
