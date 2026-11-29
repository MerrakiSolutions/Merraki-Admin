'use client'

import { useState } from 'react'
import { useForm, Controller, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { Plus, Trash2, Loader2, GripVertical } from 'lucide-react'
import { FounderTestQuestion } from '@/lib/api/founder-test-questions'

const optionSchema = z.object({
  value: z.string().min(1, 'Required'),
  label: z.string().min(1, 'Required'),
  score: z.coerce.number().int().min(0).max(10),
})

const schema = z.object({
  questionKey: z.string().min(1).regex(/^[a-z0-9_]+$/, 'lowercase, numbers, underscores only'),
  section: z.string().min(1),
  sectionLabel: z.string().min(1),
  category: z.string().min(1),
  question: z.string().min(1),
  description: z.string().optional(),
  type: z.enum(['single', 'scale']),
  isActive: z.boolean(),
  options: z.array(optionSchema).min(2, 'At least 2 options required'),
})

type FormValues = z.infer<typeof schema>
type FormInput = z.input<typeof schema>

interface QuestionFormProps {
  question?: FounderTestQuestion
  onSubmit: (data: FormValues) => Promise<void>
  isLoading?: boolean
}

export function QuestionForm({ question, onSubmit, isLoading }: QuestionFormProps) {
  const form = useForm<FormInput, unknown, FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      questionKey: question?.questionKey ?? '',
      section: question?.section ?? '',
      sectionLabel: question?.sectionLabel ?? '',
      category: question?.category ?? '',
      question: question?.question ?? '',
      description: question?.description ?? '',
      type: question?.type ?? 'single',
      isActive: question?.isActive ?? true,
      options: question?.options ?? [
        { value: 'a', label: '', score: 10 },
        { value: 'b', label: '', score: 0 },
      ],
    },
  })

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'options',
  })

  const type = form.watch('type')

  const addOption = () => {
    const nextLetter = String.fromCharCode(97 + fields.length) // a, b, c...
    append({ value: nextLetter, label: '', score: 0 })
  }

  const handleGenerateScaleOptions = () => {
    const scaleOptions = Array.from({ length: 10 }, (_, i) => ({
      value: String(i + 1),
      label: i === 0 ? 'Only big transactions' : i === 9 ? 'Every rupee' : String(i + 1),
      score: i < 3 ? 0 : i < 6 ? 5 : 10,
    }))
    form.setValue('options', scaleOptions)
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Main */}
        <div className="lg:col-span-2 space-y-5">

          <div className="space-y-1.5">
            <Label>
              Question Key <span className="text-destructive">*</span>
            </Label>
            <p className="text-xs text-muted-foreground">
              Stable identifier — used to match answers. Cannot be changed after creation.
            </p>
            <Input
              placeholder="q11"
              disabled={!!question}
              {...form.register('questionKey')}
            />
            {form.formState.errors.questionKey && (
              <p className="text-xs text-destructive">{form.formState.errors.questionKey.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Section Key *</Label>
              <Input placeholder="cash" {...form.register('section')} />
            </div>
            <div className="space-y-1.5">
              <Label>Section Label *</Label>
              <Input placeholder="Cash Management" {...form.register('sectionLabel')} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Category *</Label>
            <Input placeholder="Cash & Runway Management" {...form.register('category')} />
          </div>

          <div className="space-y-1.5">
            <Label>Question *</Label>
            <Textarea
              placeholder="Do you know your monthly burn rate?"
              rows={2}
              {...form.register('question')}
            />
          </div>

          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea
              placeholder="Optional helper text shown below the question"
              rows={2}
              {...form.register('description')}
            />
          </div>

          {/* Options builder */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Answer Options *</Label>
              {type === 'scale' ? (
                <Button type="button" variant="outline" size="sm" onClick={handleGenerateScaleOptions}>
                  Generate 1–10 scale
                </Button>
              ) : (
                <Button type="button" variant="outline" size="sm" onClick={addOption} className="gap-1">
                  <Plus className="h-3.5 w-3.5" /> Add Option
                </Button>
              )}
            </div>

            <div className="space-y-2">
              {fields.map((field, index) => (
                <div
                  key={field.id}
                  className="flex items-start gap-2 bg-muted/40 rounded-lg p-3 border border-border"
                >
                  <GripVertical className="h-4 w-4 text-muted-foreground mt-2.5 shrink-0" />

                  <div className="grid grid-cols-[80px_1fr_90px] gap-2 flex-1">
                    <div>
                      <Label className="text-xs text-muted-foreground">Value</Label>
                      <Input
                        {...form.register(`options.${index}.value`)}
                        placeholder="a"
                        className="h-9"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Label</Label>
                      <Input
                        {...form.register(`options.${index}.label`)}
                        placeholder="I track it regularly..."
                        className="h-9"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Score (0-10)</Label>
                      <Input
                        type="number"
                        min={0}
                        max={10}
                        {...form.register(`options.${index}.score`)}
                        className="h-9"
                      />
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 text-destructive hover:text-destructive mt-4"
                    onClick={() => remove(index)}
                    disabled={fields.length <= 2}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>
            {form.formState.errors.options && (
              <p className="text-xs text-destructive">
                {form.formState.errors.options.message ?? 'Check option fields above.'}
              </p>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="bg-card border border-border rounded-xl p-4 space-y-4">
            <p className="text-sm font-semibold text-foreground">Settings</p>

            <div className="space-y-1.5">
              <Label>Question Type</Label>
              <Controller
                control={form.control}
                name="type"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="single">Single choice</SelectItem>
                      <SelectItem value="scale">Scale (1-10)</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">Active</p>
                <p className="text-xs text-muted-foreground">Show in the live test</p>
              </div>
              <Controller
                control={form.control}
                name="isActive"
                render={({ field }) => (
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                )}
              />
            </div>
          </div>

          <Button
            type="submit"
            className="w-full bg-brand-500 hover:bg-brand-600 text-white h-11 font-semibold"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {question ? 'Updating...' : 'Creating...'}
              </>
            ) : question ? 'Update Question' : 'Create Question'}
          </Button>
        </div>
      </div>
    </form>
  )
}