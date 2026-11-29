/** Suspense boundary for every admin page: shown while the session and data load. */
export default function AdminLoading() {
  return (
    <div className="animate-pulse" aria-busy="true" aria-label="Duke ngarkuar">
      <div className="mb-6 h-7 w-48 bg-stone-200" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 border border-stone-200 bg-paper" />
        ))}
      </div>
      <div className="mt-6 h-72 border border-stone-200 bg-paper" />
    </div>
  );
}
