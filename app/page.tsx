import Link from "next/link";
import React from "react";

const Background3D = () => {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0" style={{ perspective: '800px' }}>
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


function CommandBlock({ children }: { children: string }) {
  return (
    <div className="relative group mt-3">
      <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500 to-indigo-500 rounded-lg blur opacity-20 group-hover:opacity-40 transition duration-500"></div>
      <pre className="relative overflow-x-auto rounded-lg border border-white/10 bg-slate-900/80 px-4 py-3 text-left text-sm leading-relaxed text-indigo-100 backdrop-blur-sm shadow-inner">
        <code>{children}</code>
      </pre>
    </div>
  );
}

function Chevron() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden
      className="h-5 w-5 shrink-0 text-indigo-400 transition-transform duration-300 group-open:rotate-180"
    >
      <path
        fillRule="evenodd"
        d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-200 font-sans selection:bg-indigo-500/30 overflow-hidden relative">
      
      {/* 3D Background Objects */}
      <Background3D />

      {/* Background Glows (moved down slightly in z-index) */}
      <div className="absolute top-0 inset-x-0 h-40 bg-gradient-to-b from-indigo-500/10 to-transparent pointer-events-none z-[1]" />
      <div className="absolute top-1/4 left-1/4 z-[1] h-96 w-96 rounded-full bg-indigo-600/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 z-[1] h-96 w-96 rounded-full bg-cyan-600/10 blur-[120px] pointer-events-none" />

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-6 py-16 sm:px-8 sm:py-24 relative z-10">
        
        <header className="text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-md shadow-[0_0_15px_rgba(255,255,255,0.05)]">
            <span className="flex h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)] animate-pulse"></span>
            <p className="text-xs font-semibold tracking-widest text-cyan-300 uppercase">
              DTII Workspace
            </p>
          </div>
          
          <h1 className="text-balance text-5xl font-extrabold tracking-tight sm:text-6xl bg-clip-text text-transparent bg-gradient-to-br from-white via-slate-200 to-slate-500 drop-shadow-sm">
            Smart Classroom <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-500">Scheduling</span>
          </h1>
          
          <p className="mx-auto max-w-lg text-pretty text-base text-slate-400 leading-relaxed font-light backdrop-blur-md bg-black/10 rounded-2xl p-2">
            Vite app in <code className="text-indigo-300 bg-indigo-500/10 px-1.5 py-0.5 rounded-md border border-indigo-500/20 shadow-sm">client/</code>, Express API in <code className="text-indigo-300 bg-indigo-500/10 px-1.5 py-0.5 rounded-md border border-indigo-500/20 shadow-sm">server/</code>.
          </p>
        </header>

        <div className="mt-14 flex flex-col items-center gap-6">
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 to-indigo-600 rounded-2xl blur opacity-30 group-hover:opacity-60 transition duration-500"></div>
            <a
              href="http://localhost:5173/login"
              className="relative inline-flex h-14 items-center justify-center gap-3 rounded-2xl bg-slate-900 px-8 text-sm font-semibold text-white transition-all border border-white/10 hover:bg-slate-800 backdrop-blur-md"
            >
              Open scheduling app (sign in)
              <svg className="w-4 h-4 transition-transform group-hover:translate-x-1 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </a>
          </div>
          
          <div className="flex flex-col items-center gap-2 text-center text-sm text-slate-300/90 bg-white/5 px-6 py-4 rounded-xl border border-white/5 backdrop-blur-md shadow-xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent"></div>
            <p>
              Sign-in runs on port <strong className="text-indigo-300 font-semibold">5173</strong> (Vite), not on this Next.js page (
              <strong className="text-indigo-300 font-semibold">3000</strong>).
            </p>
            <p className="text-xs mt-1">
              <span className="text-cyan-400">Pro tip:</span> Use <code className="text-slate-200 bg-black/40 px-1.5 py-0.5 rounded border border-white/10 font-mono">npm run dev:all</code> to run everything.
            </p>
          </div>
        </div>

        <div className="mt-14 relative group">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-slate-800 to-slate-800 rounded-2xl blur opacity-50 group-hover:from-indigo-500/20 group-hover:to-cyan-500/20 transition duration-500"></div>
          <details className="relative rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur-xl transition-all duration-300 hover:border-white/20 open:bg-slate-900/90 open:shadow-2xl">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-6 py-5 text-sm font-medium text-slate-200 outline-none hover:text-white [&::-webkit-details-marker]:hidden focus-visible:ring-2 focus-visible:ring-indigo-500">
              <div className="flex items-center gap-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/20 border border-indigo-500/30 text-indigo-400 shadow-inner">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <span className="text-base tracking-wide">Manual setup (separate terminals)</span>
              </div>
              <Chevron />
            </summary>
            
            <div className="space-y-7 border-t border-white/10 px-6 pb-6 pt-5 bg-black/40 rounded-b-2xl">
              <article className="relative pl-5 border-l-2 border-indigo-500/50">
                <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                  <span className="absolute -left-[5px] w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.8)]"></span>
                  MongoDB Data Store
                </h2>
                <p className="mt-2 text-sm text-slate-300">
                  Docker (repo root): pull &amp; run Mongo 7 on port 27017.
                </p>
                <CommandBlock>{`npm run db:up`}</CommandBlock>
                <p className="mt-3 text-xs text-slate-400 leading-relaxed">
                  Stop: <code className="text-slate-200 bg-white/5 px-1.5 rounded">npm run db:down</code>. Or install MongoDB Community / use Atlas and set <code className="text-slate-200 bg-white/5 px-1.5 rounded">MONGODB_URI</code> in <code className="text-slate-200 bg-white/5 px-1.5 rounded">server/.env</code>.
                </p>
              </article>
              
              <article className="relative pl-5 border-l-2 border-cyan-500/50">
                <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                  <span className="absolute -left-[5px] w-2 h-2 rounded-full bg-cyan-500 shadow-[0_0_8px_rgba(34,211,238,0.8)]"></span>
                  Express API Server
                </h2>
                <CommandBlock>{`cd server\nnpm run dev`}</CommandBlock>
                <p className="mt-3 text-xs text-slate-400">Port 5000 · requires MongoDB.</p>
              </article>
              
              <article className="relative pl-5 border-l-2 border-purple-500/50">
                <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                  <span className="absolute -left-[5px] w-2 h-2 rounded-full bg-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.8)]"></span>
                  Scheduling UI
                </h2>
                <CommandBlock>{`cd client\nnpm run dev`}</CommandBlock>
                <p className="mt-3 text-xs text-slate-400">Usually http://localhost:5173</p>
              </article>
            </div>
          </details>
        </div>

        <footer className="mt-16 text-center z-10">
          <Link
            href="https://nextjs.org/docs"
            className="text-sm font-medium text-slate-400 transition-colors hover:text-slate-200 inline-flex items-center gap-1 group bg-black/20 px-3 py-1.5 rounded-full backdrop-blur border border-white/5"
          >
            Read Next.js docs
            <svg className="w-4 h-4 opacity-0 -translate-x-2 transition-all group-hover:opacity-100 group-hover:translate-x-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </footer>
      </main>
    </div>
  );
}
