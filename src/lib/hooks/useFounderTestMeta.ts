import { useMemo } from 'react'
import { useFounderTestArchetypes, useFounderTestQuestions } from '@/lib/hooks/useFounderTestAdmin'
import type { FounderTestArchetype } from '@/lib/api/founder-test-archetypes'

// Finds score ranges (0..max) that no active archetype covers
function findCoverageGaps(archetypes: FounderTestArchetype[], max: number): [number, number][] {
    const active = archetypes.filter((a) => a.isActive)
    if (active.length === 0 || max <= 0) return []

    const ranges = active
        .map((a) => [a.minScore, a.maxScore] as const)
        .sort((a, b) => a[0] - b[0])

    const gaps: [number, number][] = []
    let cursor = 0
    for (const [min, hi] of ranges) {
        if (min > cursor) gaps.push([cursor, min - 1])
        cursor = Math.max(cursor, hi + 1)
    }
    if (cursor <= max) gaps.push([cursor, max])
    return gaps
}

export function useFounderTestMeta() {
    const { data: archetypeList } = useFounderTestArchetypes()
    const { data: questionList } = useFounderTestQuestions()

    return useMemo(() => {
        const archetypes = archetypeList ?? []
        const questions = questionList ?? []

        const archetypeByKey = new Map(archetypes.map((a) => [a.archetypeKey, a] as const))
        const questionByKey = new Map(questions.map((q) => [q.questionKey, q] as const))

        // Mirrors the backend: each active question contributes its highest option score
        const scoreMax = questions
            .filter((q) => q.isActive)
            .reduce((sum, q) => sum + Math.max(0, ...q.options.map((o) => o.score)), 0)

        const coverageGaps = findCoverageGaps(archetypes, questions.length > 0 ? scoreMax : 0)

        return { archetypes, questions, archetypeByKey, questionByKey, scoreMax, coverageGaps }
    }, [archetypeList, questionList])
}