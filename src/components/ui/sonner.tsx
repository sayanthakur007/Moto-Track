import { Toaster as Sonner } from "sonner";
import { useTheme } from "@/contexts/ThemeContext";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  const { resolvedTheme } = useTheme();
  return <Sonner theme={resolvedTheme} position="top-right" richColors closeButton toastOptions={{ style: { borderRadius: "12px" } }} {...props} />;
};

export { Toaster };
