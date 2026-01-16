import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { trpc } from "@/lib/trpc";
import { Loader2, ArrowLeft } from "lucide-react";

type LoginStep = "email" | "role" | "password";
type Role = "superadmin" | "owner" | "cashier" | "kitchen" | "hr";

const roleLabels: Record<Role, string> = {
  superadmin: "Super Admin",
  owner: "Owner",
  cashier: "Cashier",
  kitchen: "Kitchen",
  hr: "HR",
};

const roleDescriptions: Record<Role, string> = {
  superadmin: "Full system access and restaurant management",
  owner: "Manage your restaurant, menu, and staff",
  cashier: "Process orders and handle payments",
  kitchen: "View and manage kitchen orders",
  hr: "Manage employees and schedules",
};

export default function Login() {
  const [, setLocation] = useLocation();
  const [step, setStep] = useState<LoginStep>("email");
  const [email, setEmail] = useState("");
  const [availableRoles, setAvailableRoles] = useState<Role[]>([]);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const checkEmailMutation = trpc.auth.checkEmail.useMutation({
    onSuccess: (data) => {
      if (!data.exists) {
        setError("No account found with this email");
        return;
      }
      setAvailableRoles(data.roles as Role[]);
      setStep("role");
      setError("");
    },
    onError: (err) => {
      setError(err.message);
    },
  });

  const loginMutation = trpc.auth.login.useMutation({
    onSuccess: (data) => {
      // Redirect based on role
      if (data.user.role === "superadmin") {
        setLocation("/admin");
      } else if (data.user.role === "owner") {
        setLocation("/owner");
      } else if (data.user.role === "cashier") {
        setLocation("/pos");
      } else if (data.user.role === "kitchen") {
        setLocation("/kitchen");
      } else if (data.user.role === "hr") {
        setLocation("/hr");
      }
    },
    onError: (err) => {
      setError(err.message);
    },
  });

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    checkEmailMutation.mutate({ email });
  };

  const handleRoleSelect = (role: Role) => {
    setSelectedRole(role);
    setStep("password");
    setError("");
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole) return;
    setError("");
    loginMutation.mutate({ email, role: selectedRole, password });
  };

  const handleBack = () => {
    if (step === "password") {
      setStep("role");
      setPassword("");
    } else if (step === "role") {
      setStep("email");
      setAvailableRoles([]);
    }
    setError("");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-indigo-600 mb-2">Electro-POS</h1>
          <p className="text-gray-600">Restaurant Management System</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>
              {step === "email" && "Sign In"}
              {step === "role" && "Select Your Role"}
              {step === "password" && "Enter Password"}
            </CardTitle>
            <CardDescription>
              {step === "email" && "Enter your email to continue"}
              {step === "role" && "Choose how you want to access the system"}
              {step === "password" && `Signing in as ${roleLabels[selectedRole!]}`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <Alert variant="destructive" className="mb-4">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* Step 1: Email */}
            {step === "email" && (
              <form onSubmit={handleEmailSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoFocus
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full"
                  disabled={checkEmailMutation.isPending}
                >
                  {checkEmailMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Checking...
                    </>
                  ) : (
                    "Continue"
                  )}
                </Button>
                <div className="text-center text-sm">
                  <span className="text-gray-600">Don't have an account? </span>
                  <Button
                    variant="link"
                    className="p-0 h-auto"
                    onClick={() => setLocation("/signup")}
                  >
                    Sign up
                  </Button>
                </div>
              </form>
            )}

            {/* Step 2: Role Selection (Netflix-style) */}
            {step === "role" && (
              <div className="space-y-4">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleBack}
                  className="mb-2"
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
                <div className="grid gap-3">
                  {availableRoles.map((role) => (
                    <Card
                      key={role}
                      className="cursor-pointer hover:border-indigo-500 hover:shadow-md transition-all"
                      onClick={() => handleRoleSelect(role)}
                    >
                      <CardHeader className="p-4">
                        <CardTitle className="text-lg">{roleLabels[role]}</CardTitle>
                        <CardDescription className="text-sm">
                          {roleDescriptions[role]}
                        </CardDescription>
                      </CardHeader>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Step 3: Password */}
            {step === "password" && (
              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleBack}
                  className="mb-2"
                  type="button"
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
                <div className="space-y-2">
                  <Label htmlFor="email-display">Email</Label>
                  <Input
                    id="email-display"
                    type="email"
                    value={email}
                    disabled
                    className="bg-gray-50"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoFocus
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full"
                  disabled={loginMutation.isPending}
                >
                  {loginMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    "Sign In"
                  )}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
