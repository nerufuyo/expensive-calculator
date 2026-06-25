import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"

type Op = "+" | "-" | "×" | "÷" | null
type Step = null | "confirm" | "qris"

function App() {
  const [loggedIn, setLoggedIn] = useState(false)
  const [display, setDisplay] = useState("0")
  const [stored, setStored]   = useState<number | null>(null)
  const [op, setOp]           = useState<Op>(null)
  const [fresh, setFresh]     = useState(true)
  const [step, setStep]       = useState<Step>(null)
  const [result, setResult]   = useState(0)

  const input = (d: string) => {
    if (fresh) { setDisplay(d); setFresh(false) }
    else setDisplay(p => (p === "0" ? d : p + d))
  }

  const operator = (next: Op) => {
    const cur = parseFloat(display)
    if (stored !== null && op && !fresh) {
      const v = compute(stored, cur, op)
      setStored(v); setDisplay(fmt(v))
    } else setStored(cur)
    setOp(next); setFresh(true)
  }

  const equals = () => {
    const cur = parseFloat(display)
    if (stored !== null && op) {
      setResult(compute(stored, cur, op))
      setStored(null); setOp(null); setFresh(true)
      setStep("confirm")
    }
  }

  const dismiss = () => { setStep(null); setDisplay("0") }

  const clear = () => {
    setDisplay("0"); setStored(null); setOp(null); setFresh(true)
  }

  const percent = () => {
    setDisplay(fmt(parseFloat(display) / 100)); setFresh(true)
  }

  const toggleSign = () => setDisplay(fmt(-parseFloat(display)))

  const decimal = () => {
    if (fresh) { setDisplay("0."); setFresh(false) }
    else if (!display.includes(".")) setDisplay(d => d + ".")
  }

  const qrisData = `PAY:${fmt(result)}:IDR:22498`
  const hiddenLen = fmt(result).length

  if (!loggedIn) {
    return <LoginScreen onLogin={() => setLoggedIn(true)} />
  }

  return (
    <div className="flex flex-col gap-8">
      {/* ═══════════ Display ═══════════ */}
      <div className="flex flex-col items-end justify-end px-1 pt-10 pb-1 min-h-[155px]">
        <div className="h-5 mb-2">
          {op && (
            <span className="text-[13px] text-[#615d59] tracking-normal">
              {stored} {op}
            </span>
          )}
        </div>
        <span
          className="text-[3rem] font-bold text-[#000] truncate w-full text-right leading-none"
          style={{ letterSpacing: "-1.5px" }}
        >
          {display}
        </span>
      </div>

      {/* ═══════════ Keypad ═══════════ */}
      <div className="grid grid-cols-4 gap-2.5">
        <Key onClick={clear} variant="top">
          {display !== "0" || stored ? "AC" : "C"}
        </Key>
        <Key onClick={toggleSign} variant="top">±</Key>
        <Key onClick={percent} variant="top">%</Key>
        <Key onClick={() => operator("÷")} variant="op" active={op === "÷"} sticker="purple">
          ÷
        </Key>

        <Key onClick={() => input("7")}>7</Key>
        <Key onClick={() => input("8")}>8</Key>
        <Key onClick={() => input("9")}>9</Key>
        <Key onClick={() => operator("×")} variant="op" active={op === "×"} sticker="sky">
          ×
        </Key>

        <Key onClick={() => input("4")}>4</Key>
        <Key onClick={() => input("5")}>5</Key>
        <Key onClick={() => input("6")}>6</Key>
        <Key onClick={() => operator("-")} variant="op" active={op === "-"} sticker="teal">
          −
        </Key>

        <Key onClick={() => input("1")}>1</Key>
        <Key onClick={() => input("2")}>2</Key>
        <Key onClick={() => input("3")}>3</Key>
        <Key onClick={() => operator("+")} variant="op" active={op === "+"} sticker="orange">
          +
        </Key>

        <Key onClick={() => input("0")} wide>0</Key>
        <Key onClick={decimal}>.</Key>
        <Key onClick={equals} variant="equals">=</Key>
      </div>

      {/* ═══════════ Payment dialog ═══════════ */}
      <Dialog open={step !== null} onOpenChange={(open) => { if (!open) dismiss() }}>
        <DialogContent showCloseButton>
          {step === "confirm" ? (
            <div className="flex flex-col">
              <div className="px-6 pt-6 pb-5">
                <DialogHeader>
                  <DialogTitle>Unlock your result</DialogTitle>
                  <DialogDescription>
                    This calculation consumed premium GPU compute. Pay once to reveal — results are encrypted until payment confirms.
                  </DialogDescription>
                </DialogHeader>
              </div>

              <div className="mx-6 mb-5 flex items-center justify-center gap-3 py-10 bg-[#f6f5f4] rounded-xl border border-[#e6e6e6]">
                <svg className="w-5 h-5 text-[#a39e98] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                </svg>
                <span className="text-[40px] font-bold tracking-[0.15em] text-[#a39e98] select-none leading-none">
                  {"?".repeat(hiddenLen || 1)}
                </span>
              </div>

              <div className="mx-6 mb-5 border border-[#e6e6e6] rounded-xl divide-y divide-[#e6e6e6] overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3">
                  <span className="text-[14px] text-[#615d59]">Compute time</span>
                  <span className="text-[14px] text-[#31302e]">Rp 14.999</span>
                </div>
                <div className="flex items-center justify-between px-4 py-3">
                  <span className="text-[14px] text-[#615d59]">Platform fee</span>
                  <span className="text-[14px] text-[#31302e]">Rp 7.499</span>
                </div>
                <div className="flex items-center justify-between px-4 py-3.5 bg-[#f6f5f4]">
                  <span className="text-[15px] font-semibold text-[#000]">Total</span>
                  <span className="text-[15px] font-bold text-[#0075de]">Rp 22.498</span>
                </div>
              </div>

              <div className="px-4 pb-5">
                <DialogFooter>
                  <button
                    onClick={() => setStep("qris")}
                    className="w-full bg-[#0075de] hover:bg-[#005bab] text-white font-medium text-[15px] py-3 rounded-full transition-colors active:scale-[0.98]"
                  >
                    Pay Rp 22.498 with QRIS
                  </button>
                  <button
                    onClick={dismiss}
                    className="w-full text-[13px] text-[#a39e98] hover:text-[#615d59] transition-colors py-1.5"
                  >
                    Maybe later
                  </button>
                </DialogFooter>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center text-center">
              <div className="px-6 pt-6 pb-5">
                <DialogHeader className="items-center">
                  <DialogTitle>Scan QRIS</DialogTitle>
                  <DialogDescription>
                    Open your banking or e-wallet app to complete payment
                  </DialogDescription>
                </DialogHeader>
              </div>

              <div className="mx-6 mb-6">
                <div className="bg-white p-4 rounded-xl border border-[#e6e6e6] shadow-[0_0.8px_2.9px_rgba(0,0,0,0.02),0_4px_18px_rgba(0,0,0,0.04)]">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrisData)}`}
                    alt="QRIS payment code"
                    width={200}
                    height={200}
                    className="block rounded-md"
                  />
                </div>
              </div>

              <div className="mb-6">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#e6e6e6] bg-white">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#1aae39] opacity-60" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#1aae39]" />
                  </span>
                  <span className="text-[12px] font-medium text-[#615d59]">
                    Waiting for payment
                  </span>
                </div>
              </div>

              <div className="mb-6">
                <p className="text-[11px] font-semibold tracking-[0.15em] uppercase text-[#a39e98]">
                  Total
                </p>
                <p className="text-[20px] font-bold text-[#000] mt-0.5">
                  Rp 22.498
                </p>
              </div>

              <div className="w-full px-4 pb-5">
                <button
                  onClick={dismiss}
                  className="w-full bg-white text-[#000] font-medium text-[15px] py-3 rounded-lg border border-[#e6e6e6] transition-all hover:bg-[#f6f5f4] active:scale-[0.98] shadow-[0_0.8px_2.9px_rgba(0,0,0,0.02),0_4px_18px_rgba(0,0,0,0.04)]"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

/* ═══════════════════════ Key ═══════════════════════ */

function Key({
  children, onClick, variant = "num", active, wide, sticker,
}: {
  children: React.ReactNode
  onClick: () => void
  variant?: "top" | "num" | "op" | "equals"
  active?: boolean
  wide?: boolean
  sticker?: string
}) {
  const stickerMap: Record<string, string> = {
    purple: "#d6b6f6",
    pink:   "#ff64c8",
    orange: "#dd5b00",
    teal:   "#2a9d99",
    green:  "#1aae39",
    sky:    "#62aef0",
  }

  const base = "flex items-center justify-center text-[18px] font-medium transition-all active:scale-95 select-none touch-manipulation"
  const s: Record<string, string> = {
    top:    "bg-white text-[#615d59] hover:bg-[#f6f5f4] rounded-[8px] border border-[#e6e6e6]",
    num:    "bg-white text-[#000] hover:bg-[#f6f5f4] rounded-[8px] border border-[#e6e6e6] shadow-[0_0.8px_2.9px_rgba(0,0,0,0.02),0_2px_7.8px_rgba(0,0,0,0.03),0_4px_18px_rgba(0,0,0,0.04)]",
    op:     active
      ? "bg-[#000] text-white rounded-[8px]"
      : "bg-white text-[#000] hover:bg-[#f6f5f4] rounded-[8px] border border-[#e6e6e6] shadow-[0_0.8px_2.9px_rgba(0,0,0,0.02),0_2px_7.8px_rgba(0,0,0,0.03),0_4px_18px_rgba(0,0,0,0.04)]",
    equals: "bg-[#0075de] hover:bg-[#005bab] text-white rounded-full font-semibold shadow-[0_0.8px_2.9px_rgba(0,0,0,0.02),0_2px_7.8px_rgba(0,0,0,0.03),0_4px_18px_rgba(0,0,0,0.04)]",
  }
  const sc = sticker && !active ? stickerMap[sticker] : undefined
  return (
    <button
      onClick={onClick}
      className={`${base} ${s[variant]} ${wide ? "col-span-2" : ""}`}
      style={{ aspectRatio: wide ? "auto" : "1", color: sc, borderColor: sc ? `${sc}40` : undefined }}
    >
      {children}
    </button>
  )
}

/* ═══════════════════════ Login screen ═══════════════════════ */

function LoginScreen({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (email === "user@calc.id" && password === "calc123") {
      setError("")
      onLogin()
    } else {
      setError("Invalid email or password")
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#f6f5f4]">
      <div className="w-full max-w-[360px]">
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-[0_0_0_1px_rgba(0,0,0,0.04),0_4px_16px_rgba(0,0,0,0.06),0_16px_48px_rgba(0,0,0,0.1)] overflow-hidden">
          {/* header */}
          <div className="px-6 pt-8 pb-6">
            <h1 className="text-[22px] font-bold tracking-[-0.25px] text-[#000] mb-1.5">
              Calc
            </h1>
            <p className="text-[14px] text-[#615d59] leading-relaxed">
              Sign in to access premium computation. Every calculation is billed per operation.
            </p>
          </div>

          {/* fields */}
          <div className="px-6 pb-6 flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-[13px] font-medium text-[#000]">Email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 text-[15px] text-[#000] bg-white rounded-lg border border-[#e6e6e6] placeholder:text-[#a39e98] focus:outline-none focus:ring-2 focus:ring-[#0075de]/20 focus:border-[#0075de] transition-shadow"
                autoComplete="email"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[13px] font-medium text-[#000]">Password</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 text-[15px] text-[#000] bg-white rounded-lg border border-[#e6e6e6] placeholder:text-[#a39e98] focus:outline-none focus:ring-2 focus:ring-[#0075de]/20 focus:border-[#0075de] transition-shadow"
                autoComplete="current-password"
              />
            </label>
          </div>

          {/* error */}
          {error && (
            <div className="px-6 pb-1">
              <p className="text-[13px] text-red-500 bg-red-50 rounded-lg px-3.5 py-2.5">{error}</p>
            </div>
          )}

          {/* footer */}
          <div className="px-4 pb-5 pt-2">
            <button
              type="submit"
              className="w-full bg-[#0075de] hover:bg-[#005bab] text-white font-medium text-[15px] py-3 rounded-full transition-colors active:scale-[0.98]"
            >
              Sign in
            </button>
          </div>
        </form>

        <p className="text-center text-[12px] text-[#a39e98] mt-4">
          Demo: <span className="text-[#615d59] font-medium">user@calc.id</span> / <span className="text-[#615d59] font-medium">calc123</span>
        </p>
      </div>
    </div>
  )
}

/* ═══════════════════════ Helpers ═══════════════════════ */

function compute(a: number, b: number, op: Op): number {
  switch (op) {
    case "+": return a + b
    case "-": return a - b
    case "×": return a * b
    case "÷": return b !== 0 ? a / b : a
    default:  return b
  }
}

function fmt(n: number): string {
  if (!isFinite(n)) return "Error"
  const s = parseFloat(n.toPrecision(12)).toString()
  return s.length > 12 ? n.toExponential(6) : s
}

export default App
