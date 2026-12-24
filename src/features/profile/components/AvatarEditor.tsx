import { useEffect, useRef, useState } from "react";
import { Camera, Loader2, Trash2 } from "lucide-react";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { AVATAR_TYPES, removeAvatar, resizeAvatar, saveAvatar } from "../avatar";
import { notify, reasonFor } from "@/lib/notify";

export function AvatarEditor() {
  const { user, profile, updateProfile } = useAuth();
  const input = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<{ picture: Blob; url: string } | null>(null);
  const [busy, setBusy] = useState<"preparing" | "saving" | "removing" | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (draft) return () => URL.revokeObjectURL(draft.url);
  }, [draft]);

  const run = async (state: NonNullable<typeof busy>, task: () => Promise<void>) => {
    setError(null);
    setBusy(state);
    try {
      await task();
    } catch (failure) {
      setError(reasonFor(failure));
    } finally {
      setBusy(null);
    }
  };

  const choose = (file: File | undefined) => {
    if (!file) return;
    void run("preparing", async () => {
      const picture = await resizeAvatar(file);
      setDraft({ picture, url: URL.createObjectURL(picture) });
    });
  };

  if (!user) return null;
  const current = { userId: user.id, currentUrl: profile?.avatar_url ?? null, updateProfile };

  const save = () => draft && run("saving", async () => {
    await saveAvatar({ ...current, picture: draft.picture });
    setDraft(null);
    notify.success("Profile picture saved");
  });

  const remove = () => run("removing", async () => {
    await removeAvatar(current);
    notify.success("Profile picture removed");
  });

  return (
    <div>
      <div className="flex items-center gap-4 sm:gap-5">
        {draft
          ? <img src={draft.url} alt="Preview of your new picture" className="h-20 w-20 shrink-0 rounded-full object-cover ring-2 ring-primary ring-offset-2 ring-offset-card" />
          : <UserAvatar className="h-20 w-20 [&>span]:text-2xl" />}
        <div className="min-w-0">
          <h3 className="font-semibold">{draft ? "Use this picture?" : "Profile picture"}</h3>
          <p className="text-sm text-muted-foreground">{draft ? "This is how it will look." : "JPG, PNG or WebP. It is made smaller before it is uploaded."}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {draft ? (
              <>
                <Button size="sm" onClick={save} disabled={busy !== null}>{busy === "saving" && <Loader2 className="animate-spin" />}{busy === "saving" ? "Saving…" : "Save picture"}</Button>
                <Button size="sm" variant="outline" onClick={() => setDraft(null)} disabled={busy !== null}>Cancel</Button>
              </>
            ) : (
              <>
                <Button size="sm" variant="outline" onClick={() => input.current?.click()} disabled={busy !== null}>
                  {busy === "preparing" ? <Loader2 className="animate-spin" /> : <Camera />} {profile?.avatar_url ? "Change picture" : "Upload picture"}
                </Button>
                {profile?.avatar_url && (
                  <Button size="sm" variant="ghost" className="text-destructive" onClick={remove} disabled={busy !== null}>
                    {busy === "removing" ? <Loader2 className="animate-spin" /> : <Trash2 />} Remove
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      {error && <p role="alert" className="mt-3 text-sm font-medium text-destructive">{error}</p>}
      <input ref={input} type="file" accept={AVATAR_TYPES.join(",")} aria-label="Profile picture file" className="hidden" tabIndex={-1} onChange={(event) => { choose(event.target.files?.[0]); event.target.value = ""; }} />
    </div>
  );
}
