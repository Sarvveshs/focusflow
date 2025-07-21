import { useState } from "react";
import { motion } from "framer-motion";
import { useAuthActions } from "@convex-dev/auth/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

interface AuthCardProps {
  onAuthSuccess?: () => void;
}

export function AuthCard({ onAuthSuccess }: AuthCardProps) {
  const { signIn } = useAuthActions();
  const [step, setStep] = useState<"signIn" | { email: string }>("signIn");

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className="w-full max-w-md mx-auto"
    >
      <Card className="bg-gray-900 border-gray-700 shadow-2xl">
        <CardHeader className="space-y-4 pb-6">
          <div className="flex justify-center">
            <div className="text-red-600 text-3xl font-bold">PRODFLIX</div>
          </div>
          <div className="space-y-2 text-center">
            <CardTitle className="text-2xl font-bold text-white">
              {step === "signIn" ? "Welcome to Prodflix" : "Check Your Email"}
            </CardTitle>
            <CardDescription className="text-gray-300 text-base">
              {step === "signIn"
                ? "Your Netflix-style productivity platform"
                : `We sent a verification code to ${typeof step === "object" ? step.email : ""}`}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-6 pb-8">
          {step === "signIn" ? (
            <SignInForm handleCodeSent={(email) => setStep({ email })} />
          ) : (
            <CodeForm
              email={typeof step === "object" ? step.email : ""}
              handleCancel={() => setStep("signIn")}
              onAuthSuccess={onAuthSuccess}
            />
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

function SignInForm({
  handleCodeSent,
}: {
  handleCodeSent: (email: string) => void;
}) {
  const { signIn } = useAuthActions();
  const [isLoading, setIsLoading] = useState(false);

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const email = formData.get("email") as string;
        setIsLoading(true);
        signIn("resend-otp", { email })
          .then(() => handleCodeSent(email))
          .catch((error: any) => {
            console.error("Sign in error:", error);
            toast.error("Failed to send verification code");
          })
          .finally(() => setIsLoading(false));
      }}
    >
      <div className="space-y-3">
        <Label htmlFor="email" className="text-white text-base font-medium">
          Email Address
        </Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="Enter your email"
          className="h-12 text-base bg-gray-800 border-gray-600 text-white placeholder-gray-400 focus:border-red-500 focus:ring-red-500"
        />
      </div>
      <Button
        type="submit"
        disabled={isLoading}
        className="w-full h-12 text-base font-medium bg-red-600 hover:bg-red-700 text-white"
      >
        {isLoading ? (
          <div className="flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Sending Code...
          </div>
        ) : (
          "Send Verification Code"
        )}
      </Button>
      <p className="text-center text-sm text-gray-400">
        We'll send you a verification code to sign in
      </p>
    </form>
  );
}

function CodeForm({
  email,
  handleCancel,
  onAuthSuccess,
}: {
  email: string;
  handleCancel: () => void;
  onAuthSuccess?: () => void;
}) {
  const { signIn } = useAuthActions();
  const [isLoading, setIsLoading] = useState(false);

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const code = formData.get("code") as string;
        setIsLoading(true);
        signIn("resend-otp", { email, code })
          .then(() => {
            toast.success("Successfully signed in!");
            onAuthSuccess?.();
          })
          .catch((error: any) => {
            console.error("Verification error:", error);
            toast.error("Invalid verification code");
          })
          .finally(() => setIsLoading(false));
      }}
    >
      <div className="space-y-3">
        <Label htmlFor="code" className="text-white text-base font-medium">
          Verification Code
        </Label>
        <Input
          id="code"
          name="code"
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete="one-time-code"
          required
          placeholder="Enter 6-digit code"
          maxLength={6}
          className="h-12 text-base text-center tracking-widest bg-gray-800 border-gray-600 text-white placeholder-gray-400 focus:border-red-500 focus:ring-red-500"
        />
      </div>
      <Button
        type="submit"
        disabled={isLoading}
        className="w-full h-12 text-base font-medium bg-red-600 hover:bg-red-700 text-white"
      >
        {isLoading ? (
          <div className="flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Verifying...
          </div>
        ) : (
          "Verify & Sign In"
        )}
      </Button>
      <div className="flex flex-col space-y-3">
        <Button
          type="button"
          variant="outline"
          onClick={handleCancel}
          className="w-full h-12 text-base border-gray-600 text-white hover:bg-gray-800"
        >
          Back to Email
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => {
            setIsLoading(true);
            signIn("resend-otp", { email })
              .then(() => toast.success("New code sent!"))
              .catch(() => toast.error("Failed to resend code"))
              .finally(() => setIsLoading(false));
          }}
          disabled={isLoading}
          className="w-full h-12 text-base text-gray-300 hover:text-white hover:bg-gray-800"
        >
          Resend Code
        </Button>
      </div>
    </form>
  );
}