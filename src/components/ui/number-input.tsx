import * as React from "react";
import { Input } from "@/components/ui/input";

interface NumberInputProps extends Omit<React.ComponentPropsWithoutRef<typeof Input>, "type" | "inputMode" | "onChange"> {
  onChange: (text: string) => void;
  /** Whole numbers get the plain digit keypad on phones; other fields get one with a decimal point. */
  whole?: boolean;
}

/** A text field for numbers. Unlike type="number", scrolling over it never changes the value. */
const NumberInput = React.forwardRef<HTMLInputElement, NumberInputProps>(({ onChange, whole = false, ...props }, ref) => (
  <Input
    ref={ref}
    inputMode={whole ? "numeric" : "decimal"}
    autoComplete="off"
    onChange={(event) => onChange(event.target.value.replace(/[^\d.,]/g, ""))}
    {...props}
  />
));
NumberInput.displayName = "NumberInput";

export { NumberInput };
