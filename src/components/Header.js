import ThemeToggle from "./ThemeToggle";

export default function Header() {
  return (
    <header className="flex items-center justify-between py-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-800 dark:text-white tracking-tight">
          <span className="text-primary">Work</span>track
        </h1>
        <p className="text-slate-500 text-sm">Dashboard Overview</p>
      </div>
      <div className="flex items-center gap-4">
        <ThemeToggle />
        <div className="h-11 w-11 rounded-2xl bg-pastel-blue flex items-center justify-center border border-blue-200 dark:border-blue-900 shadow-sm">
          <span className="text-xs font-bold text-blue-600 dark:text-blue-200">JD</span>
        </div>
      </div>
    </header>
  );
}

