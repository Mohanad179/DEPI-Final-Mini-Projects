import { useForm } from "react-hook-form"
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import axios from "axios"
import { LOGIN_URL } from "../../data/API"
import { authContext } from "../AuthContext/AuthContext"
import { useContext, useState } from "react"
import { Eye, EyeOff, Mail, ShieldCheck, ChevronRight, Plus, Sparkles, LoaderCircle } from "lucide-react"
import image from "../../assets/medidash-command-center.png"

const loginSchema = z.object({
  email: z.email("Email is invalid"),
  password: z.string("Password is invalid").min(1, "Password is required")
})

export default function LoginForm() {
  const [showPassword, setShowPassword] = useState(false)
  const [keepSignedIn, setKeepSignedIn] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [submitError, setSubmitError] = useState("")
  const { setFirstName, setToken } = useContext(authContext)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: { email: "", password: "" },
    resolver: zodResolver(loginSchema)
  })


  async function onSubmit(values){
    setIsLoading(true)
    setSubmitError("")
    try {
      
      const {data} = await axios.post(LOGIN_URL, values);
      const fullName = data.data.name;
      const firstName = fullName.trim().split(/\s+/)[0];
      setFirstName(firstName, keepSignedIn);
      setToken(data.token, keepSignedIn);

    } catch (error) {
      setSubmitError(
        error.response
          ? "Invalid email or password."
          : "Unable to sign in. Please try again."
      )
    } finally {
      setIsLoading(false)
    }
  }


  return (
    <div className="flex min-h-screen w-full bg-white">
      {/* Left: form */}
      <section className="flex w-full items-center justify-center px-6 py-10 min-[900px]:w-[42%] min-[900px]:px-10">
        <div className="w-full max-w-122">
          {/* Logo */}
          <div className="mb-10 flex items-center gap-3 min-[900px]:mb-16">
            <span className="flex size-10 items-center justify-center rounded-xl bg-teal text-white shadow-md">
              <Plus size={22} strokeWidth={3} />
            </span>
            <span className="text-2xl font-semibold text-ink">
              Medi<span className="text-teal">Dash</span>
            </span>
          </div>

          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-teal">
            Secure clinical access
          </p>
          <h1 className="text-4xl font-semibold tracking-tight text-ink min-[900px]:text-5xl">
            Welcome back
          </h1>
          <p className="mb-10 mt-3 text-sm text-ink/60">
            Sign in to access your hospital command center.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
            {/* Email */}
            <div className="flex flex-col gap-2">
              <label htmlFor="email" className="text-sm font-medium text-ink">Work email</label>
              <div className="relative">
                <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  aria-invalid={errors.email ? "true" : "false"}
                  placeholder="example@gmail.com"
                  className="h-14 w-full rounded-xl border border-line bg-white pl-12 pr-4 text-sm text-ink outline-none transition-colors focus:border-teal"
                  {...register("email", { required: "Email is required" })}
                />
              </div>
              {errors.email && <p className="text-sm text-danger" role="alert">{errors.email.message}</p>}
            </div>

            {/* Password */}
            <div className="flex flex-col gap-2">
              <label htmlFor="password" className="text-sm font-medium text-ink">Password</label>
              <div className="relative">
                <ShieldCheck size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  aria-invalid={errors.password ? "true" : "false"}
                  placeholder="******"
                  className="h-14 w-full rounded-xl border border-line bg-white pl-12 pr-12 text-sm text-ink outline-none transition-colors focus:border-teal"
                  {...register("password", { required: "Password is required" })}
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword(prev => !prev)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-ink/50 hover:text-ink"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <p className="text-sm text-danger" role="alert">{errors.password.message}</p>}
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs text-ink/60">
              <input
                type="checkbox"
                checked={keepSignedIn}
                onChange={(event) => setKeepSignedIn(event.target.checked)}
                className="size-4 rounded accent-teal"
              />
              Keep me signed in on this device
            </label>

            {submitError && <p className="text-sm text-danger" role="alert">{submitError}</p>}

            <button
              type="submit"
              disabled={isLoading}
              aria-busy={isLoading}
              className="mt-1 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-teal text-sm font-semibold text-white shadow-md transition-colors hover:bg-teal/90 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isLoading ? (
                <>
                  Signing in...
                  <LoaderCircle size={18} className="animate-spin" />
                </>
              ) : (
                <>
                  Sign in securely
                  <ChevronRight size={18} />
                </>
              )}
            </button>
          </form>

          <p className="mt-12 flex items-center justify-center gap-2 text-center text-[11px] text-ink/40">
            <ShieldCheck size={14} />
            HIPAA-compliant · 256-bit encryption · Monitored access
          </p>
        </div>
      </section>

      {/* Right: image (hidden below 900px) */}
      <aside className="relative hidden flex-1 overflow-hidden min-[900px]:flex">
        <img
          src={image}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(10,25,40,0.92),rgba(10,25,40,0.35)_55%,rgba(10,25,40,0.1))]" />

        <div className="relative flex w-full flex-col justify-between p-10">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-teal text-white shadow-md">
                <Plus size={22} strokeWidth={3} />
              </span>
              <span className="text-2xl font-semibold text-white">
                Medi<span className="text-teal">Dash</span>
              </span>
            </div>
            <span className="flex items-center gap-2 rounded-full bg-slate-900/70 px-4 py-2 text-xs font-medium text-white backdrop-blur">
              <span className="size-2 rounded-full bg-teal" />
              Systems operational
            </span>
          </div>

          <div>
            <p className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-teal">
              <Sparkles size={14} />
              Smart hospital operations
            </p>
            <h2 className="text-3xl font-semibold leading-tight tracking-tight text-white xl:text-5xl">
              Every critical decision.
              <br />
              One intelligent view.
            </h2>
            <p className="mt-4 text-sm text-white/80">
              Coordinate emergency response, beds, and clinical teams in real time.
            </p>

            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-white/20 pt-6">
              <div>
                <p className="text-xl font-semibold text-white xl:text-2xl">99.99%</p>
                <p className="mt-1 text-xs text-white/60">Platform uptime</p>
              </div>
              <div>
                <p className="text-xl font-semibold text-white xl:text-2xl">-24%</p>
                <p className="mt-1 text-xs text-white/60">Response time</p>
              </div>
              <div>
                <p className="text-xl font-semibold text-white xl:text-2xl">Real-time</p>
                <p className="mt-1 text-xs text-white/60">Clinical visibility</p>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  )
}