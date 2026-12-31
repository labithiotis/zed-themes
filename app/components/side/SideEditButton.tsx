import { Link } from '@tanstack/react-router';
import { RxPencil1 } from 'react-icons/rx';
import { Button } from '../ui/button';

export function SideEditButton() {
  return (
    <Button size="sm" variant="outline" className="flex flex-1 items-center gap-1" asChild>
      <Link to="/themes/$themeId" params={{ themeId: 'edit' }}>
        <RxPencil1 />
        <span>Edit this theme</span>
      </Link>
    </Button>
  );
}
