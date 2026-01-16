import { useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";

export default function Home() {
  const [, setLocation] = useLocation();

  useEffect(() => {
    // Redirect to login after a short delay
    const timer = setTimeout(() => {
      setLocation("/login");
    }, 100);
    return () => clearTimeout(timer);
  }, [setLocation]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-indigo-600 mb-4">Electro-POS</h1>
        <p className="text-xl text-gray-700 mb-8">
          Professional Restaurant Management & POS System
        </p>
        <div className="flex gap-4 justify-center">
          <Button
            size="lg"
            onClick={() => setLocation("/login")}
          >
            Sign In
          </Button>
          <Button
            size="lg"
            variant="outline"
            onClick={() => setLocation("/signup")}
          >
            Register Restaurant
          </Button>
        </div>
      </div>
    </div>
  );
}
