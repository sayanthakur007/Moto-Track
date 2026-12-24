import { useState } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/contexts/AuthContext";
import { useRecordForm } from "@/contexts/RecordFormContext";
import { usePrefetchVehicleModels } from "@/features/vehicle-models/hooks";
import { cn } from "@/lib/utils";

const STEPS = [
  { kind: "vehicle", title: "Add your vehicle", text: "Pick it from the list and enter the registration number.", action: "Add vehicle" },
  { kind: "fuel", title: "Log a fill-up", text: "After two full tanks you will see your real mileage.", action: "Add fuel" },
  { kind: "reminder", title: "Set a reminder", text: "For insurance, PUC or the next oil change.", action: "Add reminder" },
] as const;

interface SetupChecklistProps {
  done: Record<(typeof STEPS)[number]["kind"], boolean>;
}

/** First steps for a new account. Disappears by itself once all three are done. */
export function SetupChecklist({ done }: SetupChecklistProps) {
  const { user } = useAuth();
  const openForm = useRecordForm();
  usePrefetchVehicleModels();
  const storageKey = `mototrack-checklist-hidden-${user?.id}`;
  const [hidden, setHidden] = useState(() => {
    try {
      return localStorage.getItem(storageKey) === "yes";
    } catch {
      return false;
    }
  });

  const finished = STEPS.filter((step) => done[step.kind]).length;
  const current = STEPS.find((step) => !done[step.kind]);
  // Without a vehicle there is nothing else to show, so the list cannot be hidden yet.
  if (!current || (hidden && done.vehicle)) return null;

  const hide = () => {
    setHidden(true);
    try {
      localStorage.setItem(storageKey, "yes");
    } catch {
      // Private browsing: hidden until the page is reloaded.
    }
  };

  return (
    <Card className="p-4 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">Get started</h2>
          <p className="text-sm text-muted-foreground">{finished} of {STEPS.length} done</p>
        </div>
        {done.vehicle && <Button variant="ghost" size="sm" onClick={hide}>Hide</Button>}
      </div>
      <Progress value={(finished / STEPS.length) * 100} aria-label="Setup progress" className="mt-3" />
      <ol className="mt-2 divide-y">
        {STEPS.map((step, index) => {
          const isDone = done[step.kind];
          return (
            <li key={step.kind} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4 last:pb-0">
              <span aria-hidden="true" className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-sm font-bold", isDone ? "border-transparent bg-success/15 text-success" : step === current ? "border-primary text-link" : "text-muted-foreground")}>
                {isDone ? <Check className="h-5 w-5" /> : index + 1}
              </span>
              <div className="min-w-0 flex-1 basis-48">
                <h3 className={cn("font-semibold", isDone && "text-muted-foreground")}>{step.title}{isDone && <span className="sr-only"> (done)</span>}</h3>
                {!isDone && <p className="text-sm text-muted-foreground">{step.text}</p>}
              </div>
              {!isDone && (
                <Button variant={step === current ? "default" : "outline"} className="w-full sm:w-auto" onClick={() => openForm({ kind: step.kind })}>{step.action}</Button>
              )}
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
