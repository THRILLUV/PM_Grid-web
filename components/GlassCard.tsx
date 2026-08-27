export function GlassCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`relative overflow-hidden rounded-3xl p-px ${className}`}>
      <span className="absolute inset-0 rounded-3xl bg-white/10" />
      <span className="pg-sheen pointer-events-none absolute top-1/2 left-1/2 aspect-square w-[220%]" />
      <div className="relative rounded-[calc(1.5rem-1px)] bg-white/[0.07] p-6 backdrop-blur-2xl">
        {children}
      </div>
    </div>
  );
}
