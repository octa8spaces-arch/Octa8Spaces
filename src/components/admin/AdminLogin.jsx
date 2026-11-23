import React, { useState } from "react";
import { ShieldCheck, LoaderCircle } from "lucide-react";

const AdminLogin = ({ error, onLogin, loading }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    onLogin(email.trim(), password);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F6F3] px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-[#E8E1DA] bg-white p-7 shadow-sm sm:p-9">

        {/* LOGIN HEADER */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#1B1719]">
            <ShieldCheck
              size={30}
              className="text-[#CB8E35]"
            />
          </div>

          <p className="font-heading text-xl font-bold tracking-wide text-[#1B1719]">
            OCTA8 SPACES
          </p>

          <h1 className="mt-3 font-heading text-2xl font-semibold text-[#1B1719]">
            Admin Sign In
          </h1>

          <p className="mt-2 text-sm leading-6 text-[#71696A]">
            Sign in to manage your website content.
          </p>
        </div>

        {/* LOGIN FORM */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#1B1719]">
              Email Address
            </label>

            <input
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              placeholder="Enter your email"
              className="w-full rounded-lg border border-[#E8E1DA] px-4 py-3 text-sm outline-none transition focus:border-[#CB8E35] focus:ring-2 focus:ring-[#CB8E35]/15"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#1B1719]">
              Password
            </label>

            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              placeholder="Enter your password"
              className="w-full rounded-lg border border-[#E8E1DA] px-4 py-3 text-sm outline-none transition focus:border-[#CB8E35] focus:ring-2 focus:ring-[#CB8E35]/15"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1B1719] px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-[#342B2E] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading && (
              <LoaderCircle
                size={18}
                className="animate-spin"
              />
            )}

            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="mt-7 border-t border-[#E8E1DA] pt-5 text-center">
          <p className="text-xs text-[#71696A]">
            OCTA8 SPACES · Website Administration
          </p>
        </div>

      </div>
    </div>
  );
};

export default AdminLogin;