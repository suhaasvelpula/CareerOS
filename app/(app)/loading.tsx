export default function AppLoading() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading your dashboard">
      <div className="skeleton h-[132px] rounded-[20px]" />
      <div className="grid gap-5 lg:grid-cols-5">
        <div className="skeleton h-[320px] rounded-[20px] lg:col-span-3" />
        <div className="skeleton h-[320px] rounded-[20px] lg:col-span-2" />
      </div>
      <div className="grid gap-5 lg:grid-cols-5">
        <div className="skeleton h-[220px] rounded-[20px] lg:col-span-3" />
        <div className="skeleton h-[220px] rounded-[20px] lg:col-span-2" />
      </div>
    </div>
  );
}
