import { Badge } from '@/components/ui/badge'
import type { FounderTestArchetype } from '@/lib/api/founder-test-archetypes'

export function ArchetypeBadge({
  resultKey,
  archetype,
}: {
  resultKey: string | null
  archetype?: FounderTestArchetype
}) {
  if (!resultKey) return <span className="text-xs text-muted-foreground">—</span>

  const color = archetype?.color ?? null
  const style =
    color && /^#[0-9a-fA-F]{6}$/.test(color)
      ? { color, borderColor: `${color}40`, backgroundColor: `${color}14` }
      : undefined

  return (
    <Badge variant="outline" className="text-xs font-semibold gap-1" style={style}>
      {archetype?.badge && <span>{archetype.badge}</span>}
      {archetype?.title ?? resultKey}
    </Badge>
  )
}