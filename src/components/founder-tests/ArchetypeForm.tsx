"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { FounderTestArchetype } from "@/lib/api/founder-test-archetypes";
import { Loader2, Plus, X } from "lucide-react";
import { useState } from "react";

const schema = z.object({
  archetypeKey: z
    .string()
    .min(1)
    .regex(/^[a-z0-9_]+$/, "lowercase, numbers, underscores only"),
  title: z.string().min(1),
  badge: z.string().optional(),
  color: z.string().optional(),
  description: z.string().min(1),
  message: z.string().min(1),
  minScore: z.coerce.number().int().min(0),
  maxScore: z.coerce.number().int().min(0),
  isActive: z.boolean(),
});

type FormValues = z.infer<typeof schema>;
type FormInput = z.input<typeof schema>;

function TagListEditor({
  label,
  values,
  onChange,
}: {
  label: string;
  values: string[];
  onChange: (v: string[]) => void;
}) {
  const [input, setInput] = useState("");

  const add = () => {
    if (!input.trim()) return;
    onChange([...values, input.trim()]);
    setInput("");
  };

  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <div className="flex gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Add ${label.toLowerCase()}...`}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
        />
        <Button
          type="button"
          variant="outline"
          onClick={add}
          className="shrink-0"
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      {values.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-2">
          {values.map((v, i) => (
            <Badge
              key={i}
              variant="secondary"
              className="gap-1 cursor-pointer hover:bg-destructive/10"
              onClick={() => onChange(values.filter((_, idx) => idx !== i))}
            >
              {v}
              <X className="h-3 w-3" />
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}

interface ArchetypeFormProps {
  archetype?: FounderTestArchetype;
  onSubmit: (
    data: FormValues & {
      traits: string[];
      strengths: string[];
      growthSuggestions: string[];
      riskAreas: string[];
    },
  ) => Promise<void>;
  isLoading?: boolean;
}

export function ArchetypeForm({
  archetype,
  onSubmit,
  isLoading,
}: ArchetypeFormProps) {
  const [traits, setTraits] = useState<string[]>(archetype?.traits ?? []);
  const [strengths, setStrengths] = useState<string[]>(
    archetype?.strengths ?? [],
  );
  const [growthSuggestions, setGrowthSuggestions] = useState<string[]>(
    archetype?.growthSuggestions ?? [],
  );
  const [riskAreas, setRiskAreas] = useState<string[]>(
    archetype?.riskAreas ?? [],
  );

  const form = useForm<FormInput, unknown, FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      archetypeKey: archetype?.archetypeKey ?? "",
      title: archetype?.title ?? "",
      badge: archetype?.badge ?? "",
      color: archetype?.color ?? "#2563EB",
      description: archetype?.description ?? "",
      message: archetype?.message ?? "",
      minScore: archetype?.minScore ?? 0,
      maxScore: archetype?.maxScore ?? 100,
      isActive: archetype?.isActive ?? true,
    },
  });

  const handleSubmit = async (values: FormValues) => {
    await onSubmit({
      ...values,
      traits,
      strengths,
      growthSuggestions,
      riskAreas,
    });
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          <div className="space-y-1.5">
            <Label>
              Archetype Key *{" "}
              <span className="text-xs text-muted-foreground">
                (cannot change after creation)
              </span>
            </Label>
            <Input
              placeholder="visionary_leader"
              disabled={!!archetype}
              {...form.register("archetypeKey")}
            />
          </div>

          <div className="space-y-1.5">
            <Label>Title *</Label>
            <Input
              placeholder="The Visionary Leader"
              {...form.register("title")}
            />
          </div>

          <div className="space-y-1.5">
            <Label>Description *</Label>
            <Textarea
              rows={2}
              placeholder="Short one-liner shown as the archetype summary"
              {...form.register("description")}
            />
          </div>

          <div className="space-y-1.5">
            <Label>Full Message *</Label>
            <Textarea
              rows={5}
              placeholder="The full paragraph shown on the results page"
              {...form.register("message")}
            />
          </div>

          <TagListEditor label="Traits" values={traits} onChange={setTraits} />
          <TagListEditor
            label="Strengths"
            values={strengths}
            onChange={setStrengths}
          />
          <TagListEditor
            label="Growth Suggestions"
            values={growthSuggestions}
            onChange={setGrowthSuggestions}
          />
          <TagListEditor
            label="Risk Areas"
            values={riskAreas}
            onChange={setRiskAreas}
          />
        </div>

        <div className="space-y-4">
          <div className="bg-card border border-border rounded-xl p-4 space-y-4">
            <p className="text-sm font-semibold text-foreground">Appearance</p>
            <div className="space-y-1.5">
              <Label>Badge (emoji)</Label>
              <Input placeholder="🔵" {...form.register("badge")} />
            </div>
            <div className="space-y-1.5">
              <Label>Color</Label>
              <div className="flex items-center gap-2">
                <Input
                  type="color"
                  className="w-14 h-9 p-1"
                  {...form.register("color")}
                />
                <Input {...form.register("color")} placeholder="#2563EB" />
              </div>
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-4 space-y-4">
            <p className="text-sm font-semibold text-foreground">Score Range</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Min</Label>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  {...form.register("minScore")}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Max</Label>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  {...form.register("maxScore")}
                />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              A lead's total score (0-100) falls into exactly one archetype's
              range.
            </p>
          </div>

          <div className="bg-card border border-border rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">Active</p>
              <p className="text-xs text-muted-foreground">
                Eligible to be matched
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

          <Button
            type="submit"
            className="w-full bg-brand-500 hover:bg-brand-600 text-white h-11 font-semibold"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {archetype ? "Updating..." : "Creating..."}
              </>
            ) : archetype ? (
              "Update Archetype"
            ) : (
              "Create Archetype"
            )}
          </Button>
        </div>
      </div>
    </form>
  );
}
