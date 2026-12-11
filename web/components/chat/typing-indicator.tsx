export function TypingIndicator() {
  return (
    <div role="status" aria-live="polite" className="flex items-center gap-2 text-sm text-slate">
      <span aria-hidden="true" className="flex gap-1">
        <span className="animate-dot size-1.5 rounded-full bg-slate" />
        <span className="animate-dot size-1.5 rounded-full bg-slate [animation-delay:150ms]" />
        <span className="animate-dot size-1.5 rounded-full bg-slate [animation-delay:300ms]" />
      </span>
      Buscando en el contenido…
    </div>
  );
}
