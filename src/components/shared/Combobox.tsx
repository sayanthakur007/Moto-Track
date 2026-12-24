import { forwardRef, useState, type ComponentPropsWithoutRef } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export interface ComboboxOption {
  value: string;
  label: string;
  hint?: string;
}

// The remaining props (id, aria-invalid and so on) come from FormControl and belong on the trigger.
interface ComboboxProps extends Omit<ComponentPropsWithoutRef<typeof Button>, "value" | "onSelect" | "onChange"> {
  value: string;
  /** Shown on the trigger. Empty shows the placeholder. */
  selectedLabel: string;
  options: ComboboxOption[];
  placeholder: string;
  searchPlaceholder: string;
  emptyText: string;
  onSelect: (value: string) => void;
  /** Called with whatever was typed in the search box, so it does not have to be typed twice. */
  onOther: (typed: string) => void;
}

export const Combobox = forwardRef<HTMLButtonElement, ComboboxProps>(function Combobox(
  { value, selectedLabel, options, placeholder, searchPlaceholder, emptyText, onSelect, onOther, className, ...triggerProps },
  ref
) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const changeOpen = (next: boolean) => {
    setOpen(next);
    if (next) setSearch("");
  };

  return (
    // modal lets the list scroll by touch and wheel while it sits on top of a dialog
    <Popover open={open} onOpenChange={changeOpen} modal>
      <PopoverTrigger asChild>
        <Button
          ref={ref}
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn("h-11 w-full min-w-0 justify-between px-3 text-base font-normal aria-invalid:border-destructive sm:h-10 sm:text-sm", className)}
          {...triggerProps}
        >
          <span className={cn("truncate", !selectedLabel && "text-muted-foreground")}>{selectedLabel || placeholder}</span>
          <ChevronsUpDown className="opacity-50" aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent aria-label={searchPlaceholder} align="start" collisionPadding={8} className="w-[var(--radix-popover-trigger-width)] min-w-60 p-0">
        <Command>
          <CommandInput value={search} onValueChange={setSearch} placeholder={searchPlaceholder} aria-label={searchPlaceholder} />
          <CommandList className="max-h-[min(16rem,calc(var(--radix-popover-content-available-height)-3.5rem))]">
            <CommandEmpty>{emptyText}</CommandEmpty>
            <CommandGroup>
              {options.map((option) => (
                <CommandItem
                  key={option.value}
                  value={option.hint ? `${option.label} ${option.hint}` : option.label}
                  onSelect={() => {
                    onSelect(option.value);
                    setOpen(false);
                  }}
                >
                  <Check className={cn("h-4 w-4 shrink-0", option.value === value ? "opacity-100" : "opacity-0")} aria-hidden="true" />
                  <span className="truncate">{option.label}</span>
                  {option.hint && <span className="ml-auto shrink-0 text-xs text-muted-foreground">{option.hint}</span>}
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandGroup forceMount className="sticky bottom-0 border-t bg-popover">
              <CommandItem
                forceMount
                value="other / not listed"
                className="font-medium"
                onSelect={() => {
                  onOther(search.trim());
                  setOpen(false);
                }}
              >
                <span className="pl-6">Other / not listed</span>
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
});
