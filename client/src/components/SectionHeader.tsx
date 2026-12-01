// shared title + small subheading so Home sections look identical;
// `action` sits on the right (e.g. a "Show All" button)
const SectionHeader = ({
  id,
  title,
  subtitle,
  action,
}: {
  id: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) => (
  <div className="mb-3 flex items-end justify-between gap-4">
    <div className="min-w-0">
      <h2 id={id} className="text-base font-bold sm:text-lg">{title}</h2>
      {subtitle && <p className="text-xs text-zinc-400">{subtitle}</p>}
    </div>
    {action}
  </div>
);

export default SectionHeader;
