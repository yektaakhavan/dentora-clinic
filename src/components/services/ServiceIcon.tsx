import {
  Activity,
  AlignCenterVertical,
  Anchor,
  Baby,
  Siren,
  Sparkles,
  Stethoscope,
  Sun,
  type LucideProps,
} from "lucide-react";

import type { ServiceIcon as IconName } from "@/data/types";

const ICONS: Record<IconName, React.ComponentType<LucideProps>> = {
  stethoscope: Stethoscope,
  sparkles: Sparkles,
  anchor: Anchor,
  align: AlignCenterVertical,
  sun: Sun,
  activity: Activity,
  baby: Baby,
  siren: Siren,
};

export function ServiceIcon({ name, ...props }: { name: IconName } & LucideProps) {
  const Icon = ICONS[name];
  return <Icon aria-hidden="true" {...props} />;
}
