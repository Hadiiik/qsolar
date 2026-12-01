import type { ReactNode } from "react";

interface Props {
  title: string;
  children: ReactNode;
}

export function SectionCard({ title, children }: Props) {
  return (
    <section className="space-y-2">
      <h2 className="text-caption text-qsolar-text-secondary font-medium px-1">
        {title}
      </h2>
      <div
        className="bg-qsolar-surface border border-qsolar-border rounded-lg
                      divide-y divide-qsolar-border/60 overflow-hidden"
      >
        {children}
      </div>
    </section>
  );
}
