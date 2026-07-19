import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Play, Video } from 'lucide-react';
import { fetchVideos, type VideoItem } from '../api';

function youtubeEmbed(url: string) {
  const m = url.match(/(?:v=|youtu\.be\/)([\w-]{11})/);
  return m ? `https://www.youtube.com/embed/${m[1]}` : null;
}

const categoryAccent: Record<string, string> = {
  'Computer Science': 'from-cyan-500/20 to-indigo-600/30 ring-cyan-400/30',
  Mathematics: 'from-violet-500/20 to-fuchsia-600/30 ring-violet-400/30',
  Physics: 'from-sky-500/20 to-blue-700/30 ring-sky-400/30',
  'Business & Economics': 'from-emerald-500/20 to-teal-700/30 ring-emerald-400/30',
  'Language & Arts': 'from-amber-500/20 to-orange-600/30 ring-amber-400/30',
};

export function StudentPortalPage() {
  const [data, setData] = useState<Record<string, VideoItem[]>>({});
  const [pick, setPick] = useState<VideoItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const r = await fetchVideos();
        if (!cancelled) setData(r.categories);
      } catch {
        /* ignore */
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const categories = useMemo(() => Object.keys(data).sort(), [data]);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-slate-500">
        Loading library…
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-10">
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-8 text-white shadow-xl ring-1 ring-white/10">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-indigo-500/30 blur-3xl" />
        <div className="relative flex items-start gap-4">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20">
            <Video className="h-8 w-8 text-indigo-200" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-indigo-300">Student portal</p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">Recorded classes</h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">
              Browse curated sessions by academic branch. This portal is read-only — scheduling is
              managed by administration.
            </p>
          </div>
        </div>
      </header>

      <div className="flex flex-wrap gap-3">
        <Link
          to="/student/timetable"
          className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-900 shadow-sm transition hover:bg-indigo-100"
        >
          <CalendarDays className="h-4 w-4" />
          View section timetable
        </Link>
      </div>

      {categories.map((cat) => (
        <section key={cat}>
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-900">
            <span className="h-2 w-2 rounded-full bg-indigo-500" />
            {cat}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data[cat].map((v) => {
              const accent =
                categoryAccent[cat] ?? 'from-slate-500/20 to-slate-700/30 ring-slate-400/20';
              return (
                <button
                  key={v._id}
                  type="button"
                  onClick={() => setPick(v)}
                  className={`group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-br p-5 text-left shadow-sm ring-1 transition hover:-translate-y-0.5 hover:shadow-lg ${accent}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                        {v.durationLabel || 'Session'}
                      </p>
                      <h3 className="mt-1 text-base font-bold text-slate-900 group-hover:text-indigo-700">
                        {v.title}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-sm text-slate-600">{v.description}</p>
                    </div>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/80 text-indigo-600 shadow-sm ring-1 ring-slate-200/80">
                      <Play className="h-5 w-5" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      ))}

      {pick && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-4xl overflow-hidden rounded-2xl bg-slate-950 shadow-2xl ring-1 ring-white/10">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div>
                <p className="text-xs text-indigo-300">{pick.category}</p>
                <p className="font-semibold text-white">{pick.title}</p>
              </div>
              <button
                type="button"
                className="rounded-lg px-3 py-1.5 text-sm text-slate-300 hover:bg-white/10"
                onClick={() => setPick(null)}
              >
                Close
              </button>
            </div>
            <div className="aspect-video w-full bg-black">
              {youtubeEmbed(pick.videoUrl) ? (
                <iframe
                  title={pick.title}
                  className="h-full w-full"
                  src={youtubeEmbed(pick.videoUrl)!}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="flex h-full items-center justify-center text-slate-400">
                  <a href={pick.videoUrl} className="text-indigo-400 underline" target="_blank" rel="noreferrer">
                    Open recording
                  </a>
                </div>
              )}
            </div>
            <p className="p-4 text-sm text-slate-400">{pick.description}</p>
          </div>
        </div>
      )}
    </div>
  );
}
