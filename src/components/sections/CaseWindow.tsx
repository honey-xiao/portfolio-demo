import { ProjectWindow } from "@/components/ProjectWindow/ProjectWindow";
import type { CaseCard } from "@/lib/caseCard";

/** A case card from its data: the same on the home page, on /work and under a case. */
export function CaseWindow({
  card,
  ...controls
}: {
  card: CaseCard;
  onClose?: () => void;
  onMinimize?: () => void;
  closeOnly?: boolean;
}) {
  return (
    <ProjectWindow
      title={card.windowName}
      heading={card.heading}
      meta={card.meta}
      tags={card.tags}
      description={card.description}
      cover={card.cover}
      kind={card.kind}
      href={card.href}
      {...controls}
    />
  );
}
