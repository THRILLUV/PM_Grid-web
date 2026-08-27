export function Blobs() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="pg-blob absolute -top-24 -left-16 size-72 rounded-full bg-sky-400/20 blur-3xl" />
      <div className="pg-blob-alt absolute top-20 -right-20 size-80 rounded-full bg-indigo-400/15 blur-3xl" />
      <div className="pg-blob absolute bottom-0 left-1/3 size-64 rounded-full bg-zinc-200/10 blur-3xl" />
    </div>
  );
}
