"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RichTextEditor } from "@/components/forms/RichTextEditor";
import type { Job, JobInput } from "@/lib/api/jobs";
import { Loader2, Plus, X, Link2 } from "lucide-react";

const TYPE_OPTIONS = [
  "Full-time",
  "Part-time",
  "Contract",
  "Internship",
  "Freelance",
];
const TEAM_SUGGESTIONS = [
  "Finance",
  "Engineering",
  "Design",
  "Marketing",
  "Operations",
  "Sales",
];
const LOCATION_SUGGESTIONS = ["Remote", "Hybrid", "On-site"];

const schema = z.object({
  title: z.string().trim().min(2, "Title is required").max(200),
  team: z.string().trim().min(1, "Team is required").max(100),
  type: z.string().min(1, "Job type is required"),
  location: z.string().trim().min(1, "Location is required").max(150),
  applyUrl: z
    .string()
    .trim()
    .max(500)
    .refine(
      (v) => v === "" || /^https?:\/\/\S+$/i.test(v),
      "Must be a full link starting with http:// or https://",
    ),
  isActive: z.boolean(),
  displayOrder: z.number().int().min(0, "Must be 0 or more"),
});

type FormValues = z.infer<typeof schema>;

interface JobFormProps {
  job?: Job;
  onSubmit: (data: JobInput) => Promise<void>;
  isLoading?: boolean;
}

export function JobForm({ job, onSubmit, isLoading }: JobFormProps) {
  const [description, setDescription] = useState<any>(job?.description ?? null);
  const [requirements, setRequirements] = useState<string[]>(
    job?.requirements ?? [],
  );
  const [reqInput, setReqInput] = useState("");

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: job?.title ?? "",
      team: job?.team ?? "",
      type: job?.type ?? "Full-time",
      location: job?.location ?? "",
      applyUrl: job?.applyUrl ?? "",
      isActive: job?.isActive ?? true,
      displayOrder: job?.displayOrder ?? 0,
    },
  });

  // Keep a stored custom type selectable even if it isn't one of the presets
  const typeOptions =
    job && !TYPE_OPTIONS.includes(job.type)
      ? [job.type, ...TYPE_OPTIONS]
      : TYPE_OPTIONS;

  const addRequirement = () => {
    const v = reqInput.trim();
    if (!v) return;
    setRequirements((prev) => [...prev, v]);
    setReqInput("");
  };

  const handleSubmit = async (values: FormValues) => {
    // Don't lose a requirement that was typed but never "added"
    const pending = reqInput.trim();
    const finalRequirements = pending
      ? [...requirements, pending]
      : requirements;

    await onSubmit({
      title: values.title,
      team: values.team,
      type: values.type,
      location: values.location,
      description,
      requirements: finalRequirements,
      applyUrl: values.applyUrl ? values.applyUrl : null,
      isActive: values.isActive,
      displayOrder: values.displayOrder,
    });
  };

  const errors = form.formState.errors;

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ── Main ─────────────────────────────────── */}
        <div className="lg:col-span-2 space-y-5">
          <div className="space-y-1.5">
            <Label htmlFor="title">
              Job Title <span className="text-destructive">*</span>
            </Label>
            <Input
              id="title"
              placeholder="e.g. Senior Financial Analyst"
              {...form.register("title")}
              className={errors.title ? "border-destructive" : ""}
            />
            {errors.title && (
              <p className="text-xs text-destructive">{errors.title.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="team">
                Team <span className="text-destructive">*</span>
              </Label>
              <Input
                id="team"
                placeholder="Finance"
                {...form.register("team")}
                className={errors.team ? "border-destructive" : ""}
              />
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {TEAM_SUGGESTIONS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() =>
                      form.setValue("team", t, { shouldValidate: true })
                    }
                    className="text-xs px-2 py-0.5 rounded-full border border-border text-muted-foreground hover:text-foreground hover:border-brand-300 transition-colors"
                  >
                    {t}
                  </button>
                ))}
              </div>
              {errors.team && (
                <p className="text-xs text-destructive">
                  {errors.team.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="location">
                Location <span className="text-destructive">*</span>
              </Label>
              <Input
                id="location"
                placeholder="Remote, Mumbai, Hybrid..."
                {...form.register("location")}
                className={errors.location ? "border-destructive" : ""}
              />
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {LOCATION_SUGGESTIONS.map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() =>
                      form.setValue("location", l, { shouldValidate: true })
                    }
                    className="text-xs px-2 py-0.5 rounded-full border border-border text-muted-foreground hover:text-foreground hover:border-brand-300 transition-colors"
                  >
                    {l}
                  </button>
                ))}
              </div>
              {errors.location && (
                <p className="text-xs text-destructive">
                  {errors.location.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Description</Label>
            <p className="text-xs text-muted-foreground">
              What the role involves — shown on the careers page.
            </p>
            <RichTextEditor
              content={description}
              onChange={setDescription}
              placeholder="Describe the role, responsibilities and what success looks like..."
            />
          </div>

          {/* Requirements */}
          <div className="space-y-1.5">
            <Label>Requirements</Label>
            <div className="flex gap-2">
              <Input
                value={reqInput}
                onChange={(e) => setReqInput(e.target.value)}
                placeholder="e.g. 3+ years in financial modelling"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addRequirement();
                  }
                }}
              />
              <Button
                type="button"
                variant="outline"
                onClick={addRequirement}
                className="shrink-0"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            {requirements.length > 0 && (
              <ul className="space-y-1.5 pt-1">
                {requirements.map((req, i) => (
                  <li
                    key={`${req}-${i}`}
                    className="flex items-start gap-2 bg-muted/40 border border-border rounded-lg px-3 py-2"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-brand-500 shrink-0" />
                    <span className="flex-1 text-sm text-foreground">
                      {req}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setRequirements((prev) =>
                          prev.filter((_, idx) => idx !== i),
                        )
                      }
                      className="text-muted-foreground hover:text-destructive transition-colors"
                      aria-label="Remove requirement"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* ── Sidebar ──────────────────────────────── */}
        <div className="space-y-4">
          <div className="bg-card border border-border rounded-xl p-4 space-y-4">
            <p className="text-sm font-semibold text-foreground">Publishing</p>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">Published</p>
                <p className="text-xs text-muted-foreground">
                  {form.watch("isActive")
                    ? "Visible on the careers page"
                    : "Hidden from the careers page"}
                </p>
              </div>

              <Controller
                control={form.control}
                name="isActive"
                render={({ field }) => (
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    disabled={isLoading}
                    className="h-6 w-11 bg-gray-300 data-[state=checked]:bg-brand-500 transition-colors duration-200 [&>span]:h-5 [&>span]:w-5 [&>span]:transition-transform [&>span]:duration-200"
                    aria-label="Published"
                  />
                )}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="displayOrder">Display order</Label>
              <Input
                id="displayOrder"
                type="number"
                min={0}
                {...form.register("displayOrder", { valueAsNumber: true })}
              />
              <p className="text-xs text-muted-foreground">
                Lower numbers appear first. Ties show newest first.
              </p>
              {errors.displayOrder && (
                <p className="text-xs text-destructive">
                  {errors.displayOrder.message}
                </p>
              )}
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-4 space-y-3">
            <p className="text-sm font-semibold text-foreground">Job Type</p>
            <Controller
              control={form.control}
              name="type"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {typeOptions.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="bg-card border border-border rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Link2 className="h-4 w-4 text-muted-foreground" />
              <p className="text-sm font-semibold text-foreground">
                Apply Link
              </p>
            </div>
            <Input
              type="url"
              placeholder="https://www.naukri.com/job-listings-..."
              {...form.register("applyUrl")}
              className={errors.applyUrl ? "border-destructive" : ""}
            />
            {errors.applyUrl && (
              <p className="text-xs text-destructive">
                {errors.applyUrl.message}
              </p>
            )}
            <p className="text-xs text-muted-foreground leading-relaxed">
              Any platform works — Naukri, LinkedIn, Indeed, a form. Leave blank
              to use the company-wide link set on the Jobs page.
            </p>
          </div>

          <Button
            type="submit"
            className="w-full bg-brand-500 hover:bg-brand-600 text-white h-11 font-semibold"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {job ? "Updating..." : "Creating..."}
              </>
            ) : job ? (
              "Update Job"
            ) : (
              "Create Job"
            )}
          </Button>
        </div>
      </div>
    </form>
  );
}
