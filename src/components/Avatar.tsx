import type { User } from '../types/marketplace';

interface AvatarProps {
  user?: User;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showOnline?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-base',
  xl: 'h-20 w-20 text-xl',
};

export function Avatar({ user, size = 'md', showOnline = false }: AvatarProps) {
  const cls = SIZE_CLASSES[size];
  const initials = user?.avatarInitials ?? 'U';
  const bg = user?.avatarColor ?? '#374151';

  return (
    <div className="relative inline-flex shrink-0">
      {user?.avatarUrl ? (
        <img
          src={user.avatarUrl}
          alt={user.fullName}
          referrerPolicy="no-referrer"
          className={`${cls} rounded-full object-cover border border-line`}
        />
      ) : (
        <div
          style={{ backgroundColor: bg }}
          className={`${cls} rounded-full flex items-center justify-center font-semibold text-white select-none`}
          aria-hidden="true"
        >
          {initials}
        </div>
      )}
      {showOnline && user && (
        <span
          title={user.isOnlineDemo ? 'Online (mock status)' : 'Offline (mock status)'}
          className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white ${
            user.isOnlineDemo ? 'bg-emerald-600' : 'bg-neutral-400'
          }`}
        />
      )}
    </div>
  );
}
