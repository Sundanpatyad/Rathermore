export function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <article className={`overflow-hidden bg-white ${className}`}>{children}</article>
  );
}
