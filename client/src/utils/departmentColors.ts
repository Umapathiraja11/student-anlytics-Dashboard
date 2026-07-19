/** Tailwind background classes for calendar cells by department */
const PALETTE = [
  'bg-indigo-600',
  'bg-violet-600',
  'bg-blue-600',
  'bg-sky-600',
  'bg-cyan-600',
  'bg-teal-600',
  'bg-emerald-600',
  'bg-fuchsia-600',
];

export function departmentCellClass(department: string): string {
  let h = 0;
  for (let i = 0; i < department.length; i++) {
    h = department.charCodeAt(i) + ((h << 5) - h);
  }
  return PALETTE[Math.abs(h) % PALETTE.length];
}
