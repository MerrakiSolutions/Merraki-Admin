'use client'

import { useState, useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  useSocialLinks,
  useCreateSocialLink,
  useUpdateSocialLink,
  useDeleteSocialLink,
  useReorderSocialLinks,
} from '@/lib/hooks/useBranding'
import { BrandingSocialLink } from '@/lib/api/branding'
import { PageHeader } from '@/components/shared/PageHeader'
import { DeleteConfirmDialog } from '@/components/shared/DeleteConfirmDialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Plus, Pencil, Trash2, Loader2,
  GripVertical, ExternalLink, ArrowLeft,
} from 'lucide-react'
import { SOCIAL_PLATFORMS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import Link from 'next/link'

const schema = z.object({
  platform: z.string().min(1, 'Platform is required'),
  url: z.string().url('Must be a valid URL'),
  isActive: z.boolean(),
})
type FormValues = z.infer<typeof schema>

// ── Sortable row ──────────────────────────────────────────────────

function SortableRow({
  link,
  onEdit,
  onDelete,
  onToggle,
}: {
  link: BrandingSocialLink
  onEdit: (link: BrandingSocialLink) => void
  onDelete: (id: string) => void
  onToggle: (id: string, isActive: boolean) => void
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: link.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const platform = SOCIAL_PLATFORMS.find((p) => p.value === link.platform)

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'flex items-center gap-3 bg-card rounded-xl border px-4 py-3.5 transition-all duration-150',
        isDragging
          ? 'border-brand-300 shadow-warm-md opacity-80 z-50'
          : link.isActive
          ? 'border-border hover:border-brand-200 hover:shadow-warm'
          : 'border-border/50 opacity-60'
      )}
    >
      {/* Drag handle */}
      <button
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground transition-colors touch-none"
        aria-label="Drag to reorder"
      >
        <GripVertical className="h-4 w-4" />
      </button>

      {/* Platform indicator */}
      <div
        className="h-8 w-8 rounded-lg flex items-center justify-center shrink-0 text-white text-xs font-bold"
        style={{ backgroundColor: platform?.color ?? '#6366F1' }}
      >
        {(platform?.label ?? link.platform).slice(0, 2).toUpperCase()}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-foreground">
          {platform?.label ?? link.platform}
        </p>
        <a
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="text-xs text-brand-600 hover:text-brand-700 flex items-center gap-1 w-fit"
        >
          {link.url.length > 40 ? `${link.url.slice(0, 40)}...` : link.url}
          <ExternalLink className="h-2.5 w-2.5" />
        </a>
      </div>

      {/* Toggle */}
      <Switch
        checked={link.isActive}
        onCheckedChange={(v) => onToggle(link.id, v)}
        className="shrink-0"
      />

      {/* Actions */}
      <div className="flex items-center gap-1 shrink-0">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => onEdit(link)}
        >
          <Pencil className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-destructive hover:text-destructive"
          onClick={() => onDelete(link.id)}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  )
}

// ── Main page ─────────────────────────────────────────────────────

export default function SocialLinksPage() {
  const { data: links, isLoading } = useSocialLinks()
  const createMutation = useCreateSocialLink()
  const updateMutation = useUpdateSocialLink()
  const deleteMutation = useDeleteSocialLink()
  const reorderMutation = useReorderSocialLinks()

  const [items, setItems] = useState<BrandingSocialLink[]>([])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<BrandingSocialLink | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  // sync items with server data
  useEffect(() => {
    if (links) setItems(links)
  }, [links])

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const oldIndex = items.findIndex((i) => i.id === active.id)
    const newIndex = items.findIndex((i) => i.id === over.id)
    const reordered = arrayMove(items, oldIndex, newIndex)

    setItems(reordered)

    // persist new order
    reorderMutation.mutate(
      reordered.map((item, index) => ({
        id: item.id,
        displayOrder: index + 1,
      }))
    )
  }

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { platform: 'instagram', url: '', isActive: true },
  })

  const openCreate = () => {
    setEditTarget(null)
    form.reset({ platform: 'instagram', url: '', isActive: true })
    setDialogOpen(true)
  }

  const openEdit = (link: BrandingSocialLink) => {
    setEditTarget(link)
    form.reset({
      platform: link.platform,
      url: link.url,
      isActive: link.isActive,
    })
    setDialogOpen(true)
  }

  const handleToggle = (id: string, isActive: boolean) => {
    updateMutation.mutate({ id, data: { isActive } })
  }

  const onSubmit = async (values: FormValues) => {
    if (editTarget) {
      await updateMutation.mutateAsync({ id: editTarget.id, data: values })
    } else {
      await createMutation.mutateAsync({
        ...values,
        displayOrder: (items.length ?? 0) + 1,
      })
    }
    setDialogOpen(false)
  }

  const isSubmitting = createMutation.isPending || updateMutation.isPending

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center gap-3">
        <Link href="/branding">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <PageHeader
          title="Social Links"
          description="Manage your social media links. Drag to reorder."
          actions={
            <Button
              onClick={openCreate}
              className="bg-brand-500 hover:bg-brand-600 text-white gap-2"
            >
              <Plus className="h-4 w-4" /> Add Link
            </Button>
          }
        />
      </div>

      {/* Reorder hint */}
      {items.length > 1 && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 rounded-lg px-3 py-2 w-fit">
          <GripVertical className="h-3.5 w-3.5" />
          Drag rows to reorder how links appear on your website
        </div>
      )}

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-16 bg-card rounded-xl border border-border animate-pulse"
            />
          ))}
        </div>
      ) : !items.length ? (
        <div className="rounded-xl border-2 border-dashed border-border p-12 text-center space-y-3">
          <p className="text-sm font-medium text-foreground">No social links yet</p>
          <p className="text-xs text-muted-foreground">
            Add your social media profiles to display them on your website.
          </p>
          <Button
            onClick={openCreate}
            size="sm"
            className="bg-brand-500 hover:bg-brand-600 text-white"
          >
            <Plus className="mr-2 h-3.5 w-3.5" /> Add First Link
          </Button>
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={items.map((i) => i.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-2">
              {items.map((link) => (
                <SortableRow
                  key={link.id}
                  link={link}
                  onEdit={openEdit}
                  onDelete={(id) => setDeleteId(id)}
                  onToggle={handleToggle}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      {/* Create / Edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="animate-scale-in sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editTarget ? 'Edit Social Link' : 'Add Social Link'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Platform *</Label>
              <Controller
                control={form.control}
                name="platform"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select platform..." />
                    </SelectTrigger>
                    <SelectContent>
                      {SOCIAL_PLATFORMS.map((p) => (
                        <SelectItem key={p.value} value={p.value}>
                          <div className="flex items-center gap-2">
                            <span
                              className="h-2.5 w-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: p.color }}
                            />
                            {p.label}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="url">URL *</Label>
              <Input
                id="url"
                type="url"
                placeholder="https://instagram.com/merrakisolutions"
                {...form.register('url')}
              />
              {form.formState.errors.url && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.url.message}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Active</p>
                <p className="text-xs text-muted-foreground">
                  Show this link on the website
                </p>
              </div>
              <Controller
                control={form.control}
                name="isActive"
                render={({ field }) => (
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                )}
              />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-brand-500 hover:bg-brand-600 text-white"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {editTarget ? 'Updating...' : 'Adding...'}
                  </>
                ) : editTarget ? 'Update' : 'Add Link'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
        onConfirm={async () => {
          if (!deleteId) return
          await deleteMutation.mutateAsync(deleteId)
          setDeleteId(null)
        }}
        isLoading={deleteMutation.isPending}
        title="Delete social link?"
        description="This will permanently remove this social link. This cannot be undone."
      />
    </div>
  )
}