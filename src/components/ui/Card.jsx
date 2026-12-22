export default function Card({
  as: Component = "div",
  children,
  className = "",
  ...props
}) {
  return (
    <Component
      className={`rounded-2xl border border-slate-200/80 bg-white/85 shadow-sm shadow-slate-900/5 backdrop-blur-sm transition-colors dark:border-slate-800 dark:bg-slate-900/75 dark:shadow-black/20 ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}
