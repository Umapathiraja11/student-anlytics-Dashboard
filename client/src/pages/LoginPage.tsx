import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import axios from 'axios';
import { GraduationCap, Lock, Mail } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { devApiPortHint } from '../api';

const Background3D = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0" style={{ perspective: '800px' }}>
      {/* 3D Cubes */}
      <div className="cube shape-1" style={{ left: '15%', top: '25%', '--size': '120px', animationDelay: '0s' } as any}>
        <CubeFaces />
      </div>
      <div className="cube shape-2" style={{ left: '75%', top: '15%', '--size': '180px', animationDelay: '-7s' } as any}>
        <CubeFaces />
      </div>
      <div className="cube shape-3" style={{ left: '20%', top: '75%', '--size': '90px', animationDelay: '-14s' } as any}>
        <CubeFaces />
      </div>
      <div className="cube shape-4" style={{ left: '80%', top: '70%', '--size': '140px', animationDelay: '-3s' } as any}>
        <CubeFaces />
      </div>
      <div className="cube shape-5" style={{ left: '50%', top: '50%', '--size': '60px', animationDelay: '-11s' } as any}>
        <CubeFaces />
      </div>

      <style>{`
        .cube {
          position: absolute;
          width: var(--size);
          height: var(--size);
          transform-style: preserve-3d;
          animation: floatCube 20s infinite linear;
        }
        .cube-face {
          position: absolute;
          width: 100%;
          height: 100%;
          background: rgba(99, 102, 241, 0.03);
          border: 1px solid rgba(34, 211, 238, 0.2);
          box-shadow: inset 0 0 20px rgba(99, 102, 241, 0.1);
          backdrop-filter: blur(2px);
        }
        .cube-face-front  { transform: translateZ(calc(var(--size) / 2)); }
        .cube-face-back   { transform: rotateY(180deg) translateZ(calc(var(--size) / 2)); }
        .cube-face-right  { transform: rotateY(90deg) translateZ(calc(var(--size) / 2)); }
        .cube-face-left   { transform: rotateY(-90deg) translateZ(calc(var(--size) / 2)); }
        .cube-face-top    { transform: rotateX(90deg) translateZ(calc(var(--size) / 2)); }
        .cube-face-bottom { transform: rotateX(-90deg) translateZ(calc(var(--size) / 2)); }

        @keyframes floatCube {
          0% { transform: rotateX(0deg) rotateY(0deg) rotateZ(0deg) translateY(0) translateX(0); }
          50% { transform: rotateX(180deg) rotateY(180deg) rotateZ(90deg) translateY(-150px) translateX(80px); }
          100% { transform: rotateX(360deg) rotateY(360deg) rotateZ(180deg) translateY(0) translateX(0); }
        }
        
        .shape-1 { animation-duration: 25s; filter: hue-rotate(0deg); }
        .shape-2 { animation-duration: 35s; filter: hue-rotate(60deg); }
        .shape-3 { animation-duration: 20s; filter: hue-rotate(120deg); }
        .shape-4 { animation-duration: 30s; filter: hue-rotate(180deg); }
        .shape-5 { animation-duration: 22s; filter: hue-rotate(240deg); }
      `}</style>
    </div>
  );
};

const CubeFaces = () => (
  <>
    <div className="cube-face cube-face-front"></div>
    <div className="cube-face cube-face-back"></div>
    <div className="cube-face cube-face-right"></div>
    <div className="cube-face cube-face-left"></div>
    <div className="cube-face cube-face-top"></div>
    <div className="cube-face cube-face-bottom"></div>
  </>
);

const demos = [
  { role: 'Management', email: 'management@dtii.edu', blurb: 'Edit master timetable & approve requests' },
  { role: 'Faculty (OS / CS)', email: 'os@gmail.com', blurb: 'Official section — live class alerts' },
  { role: 'Student', email: 'student@dtii.edu', blurb: 'Recordings & my progress' },
] as const;

export function LoginPage() {
  const { login, user } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const from = (loc.state as { from?: string } | null)?.from;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    const target =
      user.role === 'management'
        ? '/dashboard'
        : user.role === 'faculty'
          ? '/faculty'
          : '/student';
    nav(from && from !== '/login' ? from : target, { replace: true });
  }, [user, from, nav]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await login(email, password);
      toast.success('Welcome back');
    } catch (e) {
      if (e instanceof Error && e.message === 'API_UNREACHABLE') {
        toast.error(
          `Cannot reach the API on port ${devApiPortHint}. Start it (e.g. npm run dev:all or npm run dev --prefix server), wait for “Server listening on http://localhost:${devApiPortHint}”, then try again.`,
          { duration: 10000 }
        );
      } else if (axios.isAxiosError(e) && e.response?.status === 401) {
        toast.error('Invalid email or password. Use demo123 for seeded accounts.');
      } else if (axios.isAxiosError(e) && e.response?.status === 404) {
        toast.error(
          'Sign-in API returned 404. Open the scheduling app at http://localhost:5173 (not the Next.js page on :3000).'
        );
      } else if (axios.isAxiosError(e) && e.response?.data != null) {
        const d = e.response.data as { message?: unknown };
        if (d.message != null) toast.error(String(d.message));
        else
          toast.error(
            `Sign-in failed (HTTP ${e.response.status}). Check the API on port ${devApiPortHint} and use http://localhost:5173.`
          );
      } else {
        toast.error(
          `Sign-in failed. Ensure the API is on port ${devApiPortHint} and open http://localhost:5173.`
        );
      }
    } finally {
      setBusy(false);
    }
  };

  const fillDemo = (em: string) => {
    setEmail(em);
    setPassword('demo123');
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-white selection:bg-indigo-500/30">
      <Background3D />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-600/20 via-slate-950/80 to-slate-950 z-[1]" />
      <div className="pointer-events-none absolute -left-32 top-1/4 h-96 w-96 rounded-full bg-fuchsia-600/20 blur-[100px] z-[1]" />
      <div className="pointer-events-none absolute -right-32 bottom-1/4 h-96 w-96 rounded-full bg-cyan-500/15 blur-[100px] z-[1]" />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-6xl flex-col justify-center gap-10 px-6 py-16 lg:flex-row lg:items-center">
        <div className="flex-1 space-y-6">
          <div className="inline-flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-2 backdrop-blur-md shadow-[0_0_15px_rgba(255,255,255,0.05)]">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.5)]">
              <GraduationCap className="h-6 w-6" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-indigo-300">DTII</p>
              <p className="text-lg font-bold">Smart Classroom</p>
            </div>
          </div>
          <h1 className="text-5xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl">
            Three portals.
            <span className="block mt-2 bg-gradient-to-r from-cyan-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent drop-shadow-sm">
              One campus hub.
            </span>
          </h1>
          <p className="max-w-xl text-lg text-slate-300 font-light leading-relaxed backdrop-blur-sm bg-black/10 p-4 rounded-2xl border border-white/5">
            Management edits the master timetable. Faculty get live class alerts and can request
            changes. Students browse recorded sessions by academic branch.
          </p>
          <p className="text-sm font-medium text-indigo-300/80 bg-indigo-500/10 inline-flex px-3 py-1.5 rounded-lg border border-indigo-500/20">
            Demo password for all accounts: demo123
          </p>
        </div>

        <div className="w-full max-w-md flex-1 space-y-6">
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1 relative group">
            <div className="absolute -inset-2 bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 rounded-3xl blur opacity-0 group-hover:opacity-100 transition duration-500" />
            {demos.map((d) => (
              <button
                key={d.email}
                type="button"
                onClick={() => fillDemo(d.email)}
                className="relative rounded-2xl border border-white/10 bg-white/5 p-4 text-left transition-all duration-300 hover:border-indigo-400/50 hover:bg-white/10 hover:shadow-[0_0_20px_rgba(99,102,241,0.15)] hover:-translate-y-0.5 backdrop-blur-md"
              >
                <p className="text-xs font-bold uppercase tracking-wide text-indigo-300">{d.role}</p>
                <p className="mt-1 font-mono text-xs text-slate-300">{d.email}</p>
                <p className="mt-2 text-xs text-slate-400">{d.blurb}</p>
              </button>
            ))}
          </div>

          <form
            onSubmit={submit}
            className="group relative rounded-3xl border border-white/10 bg-slate-900/60 p-8 shadow-[0_8px_32px_rgba(0,0,0,0.4)] backdrop-blur-xl transition-all duration-500 hover:border-white/20 hover:shadow-[0_8px_32px_rgba(99,102,241,0.2)]"
          >
            <div className="absolute -inset-0.5 bg-gradient-to-tr from-cyan-500/0 via-indigo-500/20 to-purple-500/0 rounded-3xl blur opacity-0 group-hover:opacity-100 transition duration-500 pointer-events-none" />
            <h2 className="text-2xl font-bold tracking-tight">Sign in</h2>
            <label className="mt-6 block text-sm font-medium text-slate-300">
              Email
              <span className="mt-2 flex items-center gap-2 rounded-xl border border-white/10 bg-black/40 px-3 transition-colors focus-within:border-indigo-500/50 focus-within:bg-black/60 shadow-inner">
                <Mail className="h-4 w-4 text-indigo-400" />
                <input
                  type="email"
                  required
                  autoComplete="username"
                  className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-slate-600"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </span>
            </label>
            <label className="mt-5 block text-sm font-medium text-slate-300">
              Password
              <span className="mt-2 flex items-center gap-2 rounded-xl border border-white/10 bg-black/40 px-3 transition-colors focus-within:border-indigo-500/50 focus-within:bg-black/60 shadow-inner">
                <Lock className="h-4 w-4 text-indigo-400" />
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-slate-600"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </span>
            </label>
            <button
              type="submit"
              disabled={busy}
              className="relative mt-8 w-full overflow-hidden rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 py-3.5 text-sm font-bold shadow-[0_0_20px_rgba(99,102,241,0.4)] transition-all hover:shadow-[0_0_30px_rgba(99,102,241,0.6)] hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0"
            >
              <div className="absolute inset-0 flex h-full w-full justify-center [transform:skew(-12deg)_translateX(-100%)] hover:duration-1000 hover:[transform:skew(-12deg)_translateX(100%)]">
                <div className="relative h-full w-8 bg-white/20" />
              </div>
              <span className="relative z-10">{busy ? 'Signing in…' : 'Continue'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
