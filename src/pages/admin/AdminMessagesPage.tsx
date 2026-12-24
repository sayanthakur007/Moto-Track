import { useMemo, useState, type ReactNode } from "react";
import { Inbox, Search } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { ContentSkeleton } from "@/components/shared/PageSkeleton";
import { EmptyState, LoadError } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useContactMessages } from "@/features/contact/hooks";
import { formatDateTime } from "@/lib/format";
import type { ContactMessage } from "@/types/database";

// Messages come from a public form, so encode the address to keep it from adding its own mail headers.
const mailtoHref = (email: string) => `mailto:${encodeURIComponent(email).replace("%40", "@")}`;

function MessageDialog({ message, children }: { message: ContactMessage; children: ReactNode }) {
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader className="min-w-0 pr-8">
          <DialogTitle className="break-words leading-snug">{message.name}</DialogTitle>
          <DialogDescription>
            <a href={mailtoHref(message.email)} className="break-all font-medium text-foreground underline underline-offset-4 hover:no-underline">{message.email}</a>
            <span className="mt-1 block">{formatDateTime(message.created_at)}</span>
          </DialogDescription>
        </DialogHeader>
        <p className="min-w-0 whitespace-pre-wrap break-words border-t pt-4 text-sm leading-relaxed">{message.message}</p>
      </DialogContent>
    </Dialog>
  );
}

export function AdminMessagesPage() {
  const { data: messages = [], isPending, isError, error, refetch } = useContactMessages();
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return messages;
    return messages.filter((m) => [m.name, m.email, m.message].some((text) => text.toLowerCase().includes(query)));
  }, [messages, search]);

  return (
    <>
      <PageHeader title="Messages" description="Sent from the contact form, newest first (read-only)." />

      {isPending ? <ContentSkeleton /> : isError ? (
        <LoadError error={error} onRetry={refetch} />
      ) : messages.length === 0 ? (
        <EmptyState icon={Inbox} title="No messages yet" description="Messages sent from the contact form on the home page will appear here." />
      ) : (
        <>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input type="search" placeholder="Search name, email or message…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" aria-label="Search messages" />
            </div>
            <p className="text-sm text-muted-foreground" role="status">
              {search.trim() ? `${filtered.length} of ${messages.length}` : messages.length} {messages.length === 1 ? "message" : "messages"}
            </p>
          </div>

          {filtered.length === 0 ? (
            <EmptyState icon={Inbox} title="No messages match" description="Try a different name, email or word." actionLabel="Clear search" onAction={() => setSearch("")} />
          ) : (
            <>
              <div className="hidden overflow-hidden rounded-xl border bg-card lg:block">
                <Table>
                  <TableHeader>
                    <TableRow><TableHead>Received</TableHead><TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead>Message</TableHead><TableHead className="text-right">Full message</TableHead></TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((m) => (
                      <TableRow key={m.id}>
                        <TableCell className="text-muted-foreground">{formatDateTime(m.created_at)}</TableCell>
                        <TableCell className="max-w-44 truncate font-medium">{m.name}</TableCell>
                        <TableCell className="max-w-56 truncate">{m.email}</TableCell>
                        <TableCell className="max-w-xs truncate text-muted-foreground">{m.message}</TableCell>
                        <TableCell className="text-right">
                          <MessageDialog message={m}>
                            <Button variant="outline" size="sm" aria-label={`View message from ${m.name}`}>View</Button>
                          </MessageDialog>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:hidden">
                {filtered.map((m) => (
                  <MessageDialog key={m.id} message={m}>
                    <button className="min-w-0 rounded-xl border bg-card p-4 text-left">
                      <span className="flex items-baseline justify-between gap-3">
                        <span className="truncate font-semibold">{m.name}</span>
                        <span className="shrink-0 text-xs text-muted-foreground">{formatDateTime(m.created_at)}</span>
                      </span>
                      <span className="mt-0.5 block truncate text-sm text-muted-foreground">{m.email}</span>
                      <span className="mt-2 line-clamp-2 text-sm">{m.message}</span>
                    </button>
                  </MessageDialog>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </>
  );
}
