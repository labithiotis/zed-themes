import type { useUser } from '@clerk/tanstack-react-start';

type User = ReturnType<typeof useUser>['user'];

export function getAuthor(user: User): string {
  return user?.username || user?.fullName || 'Zed themes user';
}
