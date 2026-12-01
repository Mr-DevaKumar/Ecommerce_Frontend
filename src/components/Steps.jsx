const STEPS = ['Bag', 'Delivery & payment', 'Confirmation'];

export default function Steps({ current = 0 }) {
  return (
    <ol className="mx-auto mb-10 flex max-w-xl items-center justify-center gap-3 text-[10px] font-semibold uppercase tracking-[0.18em] sm:gap-5" aria-label="Checkout progress">
      {STEPS.map((s, i) => (
        <li key={s} className="flex items-center gap-3 sm:gap-5" aria-current={i === current ? 'step' : undefined}>
          <span className={i <= current ? 'text-indigo-700' : 'text-slate-400'}>
            <span className={`mr-2 inline-flex h-5 w-5 items-center justify-center border text-[10px] ${i <= current ? 'border-indigo-700 bg-indigo-700 text-slate-50' : 'border-slate-300'}`}>{i + 1}</span>
            <span className="max-sm:hidden">{s}</span>
          </span>
          {i < STEPS.length - 1 && <span className="h-px w-6 bg-slate-300 sm:w-12" />}
        </li>
      ))}
    </ol>
  );
}
