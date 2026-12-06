export default function Loader({ text }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-slate-text">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-line border-t-sea" />
      <span className="text-sm">{text || "Loading..."}</span>
    </div>
  );
}
