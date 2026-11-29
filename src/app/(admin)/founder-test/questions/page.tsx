"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  useFounderTestQuestions,
  useDeleteFounderTestQuestion,
  useReorderFounderTestQuestions,
  useToggleFounderTestQuestion,
} from "@/lib/hooks/useFounderTestAdmin";
import { PageHeader } from "@/components/shared/PageHeader";
import { DeleteConfirmDialog } from "@/components/shared/DeleteConfirmDialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Plus, Pencil, Trash2, GripVertical, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { FounderTestQuestion } from "@/lib/api/founder-test-questions";

function SortableQuestionRow({
  question,
  onEdit,
  onDelete,
  onToggle,
}: {
  question: FounderTestQuestion;
  onEdit: (q: FounderTestQuestion) => void;
  onDelete: (id: string) => void;
  onToggle: (id: string, isActive: boolean) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: question.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex items-start gap-3 bg-card rounded-xl border px-4 py-3.5 transition-all duration-150",
        isDragging
          ? "border-brand-300 shadow-warm-md opacity-80 z-50"
          : question.isActive
            ? "border-border hover:border-brand-200 hover:shadow-warm"
            : "border-border/50 opacity-60",
      )}
    >
      <button
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground transition-colors touch-none mt-1"
      >
        <GripVertical className="h-4 w-4" />
      </button>

      <div className="flex-1 min-w-0 space-y-1.5">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="outline" className="text-xs font-mono">
            {question.questionKey}
          </Badge>

          <Badge variant="secondary" className="text-xs">
            {question.sectionLabel}
          </Badge>

          <Badge variant="outline" className="text-xs capitalize">
            {question.type}
          </Badge>
        </div>

        <p className="text-sm font-medium text-foreground">
          {question.question}
        </p>

        <p className="text-xs text-muted-foreground">
          {question.options.length} options
        </p>
      </div>

      <Switch
        checked={question.isActive}
        onCheckedChange={(v) => onToggle(question.id, v)}
        className="shrink-0 mt-1"
      />

      <div className="flex items-center gap-1 shrink-0">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => onEdit(question)}
        >
          <Pencil className="h-3.5 w-3.5" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-destructive hover:text-destructive"
          onClick={() => onDelete(question.id)}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}

export default function FounderTestQuestionsPage() {
  const router = useRouter();

  const { data: questions, isLoading } = useFounderTestQuestions();
  const deleteMutation = useDeleteFounderTestQuestion();
  const reorderMutation = useReorderFounderTestQuestions();
  const toggleMutation = useToggleFounderTestQuestion();

  const [items, setItems] = useState<FounderTestQuestion[]>([]);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (questions) {
      setItems(questions);
    }
  }, [questions]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    const oldIndex = items.findIndex((i) => i.id === active.id);
    const newIndex = items.findIndex((i) => i.id === over.id);

    const reordered = arrayMove(items, oldIndex, newIndex);

    setItems(reordered);

    reorderMutation.mutate(
      reordered.map((item, index) => ({
        id: item.id,
        displayOrder: index + 1,
      })),
    );
  };

  const handleToggle = (id: string, isActive: boolean) => {
    // Optimistic update
    setItems((prev) => prev.map((q) => (q.id === id ? { ...q, isActive } : q)));

    toggleMutation.mutate(
      { id, isActive },
      {
        onError: () => {
          // Roll back optimistic update
          setItems((prev) =>
            prev.map((q) => (q.id === id ? { ...q, isActive: !isActive } : q)),
          );
        },
      },
    );
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center gap-3">
        <Link href="/founder-test">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>

        <PageHeader
          title="Founder Test Questions"
          description="Manage the questions shown in the founder assessment. Drag to reorder."
          actions={
            <Link href="/founder-test/questions/new">
              <Button className="bg-brand-500 hover:bg-brand-600 text-white gap-2">
                <Plus className="h-4 w-4" />
                New Question
              </Button>
            </Link>
          }
        />
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-20 bg-card rounded-xl border border-border animate-pulse"
            />
          ))}
        </div>
      ) : !items.length ? (
        <div className="rounded-xl border-2 border-dashed border-border p-12 text-center space-y-3">
          <p className="text-sm font-medium text-foreground">
            No questions yet
          </p>

          <p className="text-xs text-muted-foreground">
            Add the first question to activate the founder assessment.
          </p>

          <Link href="/founder-test/questions/new">
            <Button
              size="sm"
              className="bg-brand-500 hover:bg-brand-600 text-white"
            >
              <Plus className="mr-2 h-3.5 w-3.5" />
              Add First Question
            </Button>
          </Link>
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
              {items.map((q) => (
                <SortableQuestionRow
                  key={q.id}
                  question={q}
                  onEdit={(question) =>
                    router.push(`/founder-test/questions/${question.id}/edit`)
                  }
                  onDelete={(id) => setDeleteId(id)}
                  onToggle={handleToggle}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      <DeleteConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
        onConfirm={async () => {
          if (!deleteId) return;

          await deleteMutation.mutateAsync(deleteId);
          setDeleteId(null);
        }}
        isLoading={deleteMutation.isPending}
        title="Delete question?"
        description="This will permanently remove this question from the test. This cannot be undone."
      />
    </div>
  );
}
