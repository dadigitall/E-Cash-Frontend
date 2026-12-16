import { StatCard } from "../../ui/DashboardKit";

// Conservé pour compatibilité : délègue au StatCard du kit.
export default function KpiCard({ title, value, emoji = "💰", hint }) {
  return <StatCard label={title} value={Number(value ?? 0)} unit="FCFA" emoji={emoji} hint={hint} />;
}
