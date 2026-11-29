'use client'

import { useRouter } from 'next/navigation'
import { PageHeader } from '@/components/shared/PageHeader'
import { QuestionForm } from '@/components/founder-tests/QuestionForm'
import { useCreateFounderTestQuestion } from '@/lib/hooks/useFounderTestAdmin'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default function NewFounderTestQuestionPage() {
  const router = useRouter()
  const createMutation = useCreateFounderTestQuestion()

  const handleSubmit = async (data: any) => {
    await createMutation.mutateAsync(data)
    router.push('/founder-test/questions')
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center gap-3">
        <Link href="/founder-test/questions">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <PageHeader title="New Question" description="Add a question to the founder assessment." />
      </div>
      <div className="bg-card rounded-xl border border-border p-6">
        <QuestionForm onSubmit={handleSubmit} isLoading={createMutation.isPending} />
      </div>
    </div>
  )
}