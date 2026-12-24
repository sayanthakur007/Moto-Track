import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/contexts/AuthContext";
import { initials } from "@/lib/format";

/** The signed-in person's picture, or their initials without one. The name is always written next to it. */
export function UserAvatar({ className }: { className?: string }) {
  const { profile, displayName } = useAuth();
  return (
    <Avatar className={className} aria-hidden="true">
      {profile?.avatar_url && <AvatarImage src={profile.avatar_url} alt="" />}
      <AvatarFallback>{initials(displayName ?? "")}</AvatarFallback>
    </Avatar>
  );
}
