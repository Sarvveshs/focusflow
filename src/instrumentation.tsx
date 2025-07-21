import { ReactNode, useEffect } from "react";

export function InstrumentationProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    // Initialize any necessary instrumentation without branding
    const initInstrumentation = () => {
      // Keep functionality but remove branding
      console.log("Prodflix instrumentation initialized");
    };
    
    initInstrumentation();
  }, []);

  return <>{children}</>;
}