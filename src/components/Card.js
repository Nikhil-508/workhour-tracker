export default function Card({ children, className = "", title }) {
  return (
    <div className={`bg-white dark:bg-slate-800/50 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-700/50 ${className}`}>
      {title && <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-4">{title}</h3>}
      {children}
    </div>
  );
}
