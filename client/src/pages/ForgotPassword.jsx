import { useState } from "react";
import { ArrowLeft, KeyRound, Mail } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1 = request reset OTP, 2 = reset password using OTP
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  // Step 1: Submit email to request Reset OTP
  async function handleSendOTP(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const response = await fetch("http://localhost:5002/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to request reset OTP");

      setSuccess("OTP sent to your email! Please check your inbox.");
      setStep(2);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  // Step 2: Submit OTP & new Password to reset password
  async function handleResetPassword(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("http://localhost:5002/api/auth/reset-password-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Reset failed");

      setSuccess("Password reset successfully! Redirecting to login...");
      setTimeout(() => {
        navigate("/login/admin");
      }, 2500);
    } catch (err) {
      setError(err.message || "Invalid or expired OTP.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#eef6f7_0%,#ffffff_45%,#f4f8fb_100%)] dark:bg-[linear-gradient(180deg,#0f172a_0%,#1e293b_45%,#0f172a_100%)] px-6 py-10">
      <div className="mx-auto max-w-5xl">
        <Button asChild variant="ghost" className="mb-6 px-0 text-slate-600 hover:bg-transparent hover:text-slate-900">
          <Link to="/login/admin" className="text-foreground">
            <ArrowLeft className="h-4 w-4" />
            Back to login
          </Link>
        </Button>

        <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
          {/* Left card */}
          <Card className="border-slate-200 bg-slate-950 p-8 text-white shadow-xl shadow-slate-900/15">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-500">
              <Mail className="h-7 w-7" />
            </div>
            <h1 className="mt-6 text-4xl font-semibold tracking-tight">Forgot Password</h1>
            <p className="mt-4 text-lg leading-8 text-slate-300">
              {step === 1 
                ? "Enter your registered admin email address, and we will send you a 6-digit OTP code to verify your request."
                : "Enter the 6-digit OTP code sent to your email to verify your request and set your new password."
              }
            </p>
          </Card>

          {/* Right card (form) */}
          <Card className="border-border bg-card p-8 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-muted text-foreground">
                <KeyRound className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-2xl font-semibold text-foreground">
                  {step === 1 ? "Reset Password" : "Enter Verification OTP"}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {step === 1 ? "Provide your email to receive an OTP." : "Verify OTP and set a new password."}
                </p>
              </div>
            </div>

            {step === 1 ? (
              // Step 1 Form: Request OTP
              <form className="mt-8 space-y-6" onSubmit={handleSendOTP}>
                <div className="space-y-2">
                  <label htmlFor="email" className="text-sm font-semibold text-foreground">Email Address</label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="Enter your registered email"
                    className="w-full rounded-xl border border-border bg-muted text-foreground px-4 py-3 outline-none transition focus:border-teal-500 focus:bg-background"
                  />
                </div>

                {error ? <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p> : null}
                {success ? <p className="rounded-xl bg-teal-50 px-4 py-3 text-sm text-teal-700">{success}</p> : null}

                <Button type="submit" size="lg" disabled={loading} className="w-full bg-slate-900 text-white hover:bg-slate-800">
                  {loading ? "Sending OTP…" : "Send Reset OTP"}
                </Button>
              </form>
            ) : (
              // Step 2 Form: Verify OTP and Set Password
              <form className="mt-8 space-y-6" onSubmit={handleResetPassword}>
                <div className="space-y-2">
                  <label htmlFor="otp" className="text-sm font-semibold text-foreground">6-Digit Reset Code (OTP)</label>
                  <input
                    id="otp"
                    type="text"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    required
                    placeholder="Enter 6-digit OTP"
                    className="w-full text-center tracking-[0.25em] font-bold text-lg rounded-xl border border-border bg-muted text-foreground px-4 py-3 outline-none transition focus:border-teal-500 focus:bg-background"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="password" className="text-sm font-semibold text-foreground">New Password</label>
                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="Min 6 characters"
                    className="w-full rounded-xl border border-border bg-muted text-foreground px-4 py-3 outline-none transition focus:border-teal-500 focus:bg-background"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="confirmPassword" className="text-sm font-semibold text-foreground">Confirm New Password</label>
                  <input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    placeholder="Re-enter new password"
                    className="w-full rounded-xl border border-border bg-muted text-foreground px-4 py-3 outline-none transition focus:border-teal-500 focus:bg-background"
                  />
                </div>

                {error ? <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p> : null}
                {success ? <p className="rounded-xl bg-teal-50 px-4 py-3 text-sm text-teal-700">{success}</p> : null}

                <div className="flex gap-4">
                  <Button type="button" variant="outline" onClick={() => setStep(1)} className="w-1/3">
                    Back
                  </Button>
                  <Button type="submit" disabled={loading} className="w-2/3 bg-slate-900 text-white hover:bg-slate-800">
                    {loading ? "Resetting…" : "Reset Password"}
                  </Button>
                </div>
              </form>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
