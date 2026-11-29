"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RichTextEditor } from "@/components/forms/RichTextEditor";
import { useNewsletterCategories } from "@/lib/hooks/useNewsletter";
import { NewsletterCampaign } from "@/lib/api/newsletter";
import { Loader2, Users, Mail } from "lucide-react";

const schema = z.object({
  title: z.string().min(2, "Campaign title is required"),
  subject: z.string().min(2, "Email subject is required"),
  categoryId: z.string().optional().nullable(),
});

type FormValues = z.infer<typeof schema>;

interface CampaignFormProps {
  campaign?: NewsletterCampaign;
  onSubmit: (data: {
    title: string;
    subject: string;
    content: any;
    categoryId?: string | null;
  }) => Promise<void>;
  isLoading?: boolean;
}

export function CampaignForm({
  campaign,
  onSubmit,
  isLoading,
}: CampaignFormProps) {
  const { data: categories } = useNewsletterCategories();
  const [content, setContent] = useState<any>(campaign?.content ?? null);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: campaign?.title ?? "",
      subject: campaign?.subject ?? "",
      categoryId: campaign?.categoryId ?? null,
    },
  });

  const handleSubmit = async (values: FormValues) => {
    await onSubmit({
      title: values.title,
      subject: values.subject,
      content,
      categoryId:
        values.categoryId === "all" ? null : (values.categoryId ?? null),
    });
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ── Main ──────────────────────────────────── */}
        <div className="lg:col-span-2 space-y-5">
          {/* Internal title */}
          <div className="space-y-1.5">
            <Label htmlFor="title">
              Campaign Name <span className="text-destructive">*</span>
            </Label>
            <p className="text-xs text-muted-foreground">
              Internal name for your reference — not shown to subscribers.
            </p>
            <Input
              id="title"
              placeholder="e.g. January 2025 Newsletter"
              {...form.register("title")}
              className={
                form.formState.errors.title ? "border-destructive" : ""
              }
            />
            {form.formState.errors.title && (
              <p className="text-xs text-destructive">
                {form.formState.errors.title.message}
              </p>
            )}
          </div>

          {/* Email subject */}
          <div className="space-y-1.5">
            <Label htmlFor="subject">
              <div className="flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5" />
                Email Subject <span className="text-destructive">*</span>
              </div>
            </Label>
            <p className="text-xs text-muted-foreground">
              This is what subscribers will see in their inbox.
            </p>
            <Input
              id="subject"
              placeholder="e.g. Your monthly finance tips are here 🎯"
              {...form.register("subject")}
              className={
                form.formState.errors.subject ? "border-destructive" : ""
              }
            />
            {form.formState.errors.subject && (
              <p className="text-xs text-destructive">
                {form.formState.errors.subject.message}
              </p>
            )}
          </div>

          {/* Email body */}
          <div className="space-y-1.5">
            <Label>
              Email Content <span className="text-destructive">*</span>
            </Label>
            <p className="text-xs text-muted-foreground">
              Write your newsletter content. Images, headings, and links are all
              supported.
            </p>
            <RichTextEditor
              content={content}
              onChange={setContent}
              placeholder="Write your newsletter content here..."
            />
          </div>
        </div>

        {/* ── Sidebar ───────────────────────────────── */}
        <div className="space-y-4">
          {/* Audience */}
          <div className="bg-card border border-border rounded-xl p-4 space-y-4">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-muted-foreground" />
              <p className="text-sm font-semibold text-foreground">Audience</p>
            </div>
            <div className="space-y-1.5">
              <Label>Send to</Label>
              <Controller
                control={form.control}
                name="categoryId"
                render={({ field }) => (
                  <Select
                    value={field.value ?? "all"}
                    onValueChange={(v) =>
                      field.onChange(v === "all" ? null : v)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select audience..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">
                        All confirmed subscribers
                      </SelectItem>
                      {categories?.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name} only
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              <p className="text-xs text-muted-foreground">
                Only confirmed subscribers will receive this campaign.
              </p>
            </div>
          </div>

          {/* Tips */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-2">
            <p className="text-xs font-semibold text-amber-800">
              Before you send
            </p>
            <ul className="text-xs text-amber-700 space-y-1.5">
              <li>• Every email includes an unsubscribe link</li>
              <li>• Only confirmed subscribers receive campaigns</li>
              <li>• Sent campaigns cannot be edited</li>
              <li>• Large campaigns are batched automatically</li>
            </ul>
          </div>

          {/* Submit */}
          <Button
            type="submit"
            className="w-full bg-brand-500 hover:bg-brand-600 text-white h-11 font-semibold"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {campaign ? "Updating..." : "Creating..."}
              </>
            ) : campaign ? (
              "Update Campaign"
            ) : (
              "Save Campaign"
            )}
          </Button>
        </div>
      </div>
    </form>
  );
}
