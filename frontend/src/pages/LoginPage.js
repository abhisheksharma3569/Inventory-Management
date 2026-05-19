import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { formatError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Scissors } from "lucide-react";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(formatError(err.response?.data?.detail) || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left side - Image */}
      <div
        className="hidden lg:flex lg:w-1/2 relative items-center justify-center"
        style={{
          backgroundImage: "url(https://images.unsplash.com/photo-1612891496263-f91b2fef2379?w=1200&q=80)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-black/60" />
        <div className="relative z-10 text-white px-12 max-w-lg">
          <Scissors className="w-12 h-12 text-[#FF5900] mb-6" />
          <h1 className="font-heading text-4xl font-black tracking-tight mb-4">
            Garment ERP
          </h1>
          <p className="text-lg text-white/80 leading-relaxed">
            Production management from design to dispatch. Track orders, materials, and processes in real-time.
          </p>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="flex-1 flex items-center justify-center bg-[#F9F9F8] px-6">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <Scissors className="w-8 h-8 text-[#FF5900]" />
            <span className="font-heading text-2xl font-black">GarmentERP</span>
          </div>

          <h2 className="font-heading text-2xl font-bold tracking-tight mb-1">
            Sign in
          </h2>
          <p className="text-sm text-neutral-500 mb-8">
            Enter your credentials to access the system
          </p>

          {error && (
            <div
              className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 mb-6"
              data-testid="login-error"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1.5 block">
                Email
              </Label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                required
                className="rounded-none border-neutral-300 focus:ring-2 focus:ring-[#FF5900] focus:border-transparent"
                data-testid="login-email-input"
              />
            </div>
            <div>
              <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1.5 block">
                Password
              </Label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
                className="rounded-none border-neutral-300 focus:ring-2 focus:ring-[#FF5900] focus:border-transparent"
                data-testid="login-password-input"
              />
            </div>
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-[#FF5900] text-white rounded-none hover:bg-[#E04E00] font-semibold h-11"
              data-testid="login-submit-btn"
            >
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          <p className="text-xs text-neutral-400 mt-6 text-center">
            Default: admin@example.com / admin123
          </p>
        </div>
      </div>
    </div>
  );
}
