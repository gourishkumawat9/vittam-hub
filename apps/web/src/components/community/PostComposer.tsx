"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useCreatePost } from "@vittamhub/api-client";
import { createPostInputSchema, foundersCanSee, type CreatePostInput, type PostType, type User } from "@vittamhub/types";
import { Avatar, Button, Dialog, Input, Textarea } from "@vittamhub/ui";
import { BarChart3, CalendarDays, Megaphone, MessageSquare, Plus, Rocket, X, type IconComponent } from "@vittamhub/ui/icons";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useForm } from "react-hook-form";

import { localInputToIso, nowForLocalInput } from "@/lib/datetime";
import { externalHref } from "@/lib/safe-url";
import { cn } from "@/lib/utils";

import type { PostStart } from "./starters";

const MAX_POLL_OPTIONS = 10;

const KINDS: { type: PostType; label: string; icon: IconComponent }[] = [
  { type: "FOUNDER_POST", label: "Post", icon: MessageSquare },
  { type: "STARTUP_UPDATE", label: "Update", icon: Rocket },
  { type: "POLL", label: "Poll", icon: BarChart3 },
  { type: "EVENT", label: "Event", icon: CalendarDays },
  { type: "ANNOUNCEMENT", label: "Announcement", icon: Megaphone },
];

const PROMPT: Record<PostType, string> = {
  FOUNDER_POST: "What are you working on, or stuck on?",
  STARTUP_UPDATE: "What changed since last time?",
  POLL: "What do you want people to choose between?",
  EVENT: "What is it, and who should come?",
  ANNOUNCEMENT: "What should every member know?",
};

/** Only the kinds of post this person can actually publish: the API refuses the rest. */
function kindsFor(role: User["role"], startupId: string | undefined) {
  return KINDS.filter(({ type }) => (type === "STARTUP_UPDATE" ? !!startupId : type === "ANNOUNCEMENT" ? role === "ADMIN" : true));
}

const kindClass =
  "tap-target inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action";

/** Where a new post starts: one field to tap, and a shortcut to each other kind of post. */
export function ComposerBar({ viewer, startupId, onCompose }: { viewer: User; startupId?: string; onCompose: (start: PostStart) => void }) {
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <button
        type="button"
        onClick={() => onCompose({ type: "FOUNDER_POST" })}
        className="group flex h-16 w-full items-center gap-3 rounded-full border border-border bg-surface pl-3 pr-3 text-left shadow-sm transition-colors duration-200 hover:border-action-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action"
      >
        <Avatar name={viewer.fullName} src={externalHref(viewer.avatarUrl)} />
        <span className="min-w-0 flex-1 truncate text-sm text-text-secondary sm:text-base">What are you working on?</span>
        <span className="hidden h-10 shrink-0 items-center rounded-full bg-action px-5 text-sm font-semibold text-white transition-colors duration-200 group-hover:bg-action-hover sm:flex">
          Post
        </span>
      </button>
      <div className="flex flex-wrap gap-2">
        {kindsFor(viewer.role, startupId)
          .filter(({ type }) => type !== "FOUNDER_POST")
          .map(({ type, label, icon: Icon }) => (
            <button
              key={type}
              type="button"
              onClick={() => onCompose({ type })}
              className={cn(kindClass, "border border-border bg-surface text-text-primary hover:border-action-300 hover:text-action-ink")}
            >
              <Icon className="h-4 w-4 text-text-secondary" aria-hidden="true" />
              {label}
            </button>
          ))}
      </div>
    </div>
  );
}

/** The poll's answers, one field each: pressing Enter to add a tag is easy to miss, above all on a phone. */
function PollOptionFields({ options, onChange, error }: { options: string[]; onChange: (options: string[]) => void; error?: string }) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-medium text-text-primary">Answers people can pick</legend>
      {options.map((option, index) => (
        <div key={index} className="flex items-center gap-2">
          <Input
            aria-label={`Answer ${index + 1}`}
            placeholder={`Answer ${index + 1}`}
            maxLength={120}
            value={option}
            onChange={(event) => onChange(options.map((current, i) => (i === index ? event.target.value : current)))}
          />
          {options.length > 2 && (
            <Button type="button" variant="ghost" size="icon" className="shrink-0" aria-label={`Remove answer ${index + 1}`} onClick={() => onChange(options.filter((_, i) => i !== index))}>
              <X className="h-4 w-4" aria-hidden="true" />
            </Button>
          )}
        </div>
      ))}
      {error && <p className="text-xs text-danger-600">{error}</p>}
      {options.length < MAX_POLL_OPTIONS && (
        <Button type="button" variant="link" size="sm" className="w-fit px-0 py-2" onClick={() => onChange([...options, ""])}>
          <Plus className="h-4 w-4" aria-hidden="true" /> Add an answer
        </Button>
      )}
    </fieldset>
  );
}

const EMPTY_POST: CreatePostInput = { type: "FOUNDER_POST", body: "", mediaUrls: [] };
const EMPTY_POLL = ["", ""];

export function PostComposerDialog({
  start,
  onClose,
  viewer,
  startupId,
}: {
  /** What to open on; null while closed. */
  start: PostStart | null;
  onClose: () => void;
  viewer: User;
  startupId?: string;
}) {
  const createPost = useCreatePost();
  const kinds = kindsFor(viewer.role, startupId);
  const [pollOptions, setPollOptions] = useState(EMPTY_POLL);
  const {
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
    getValues,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<CreatePostInput>({ resolver: zodResolver(createPostInputSchema), defaultValues: EMPTY_POST });

  // A link can ask for a kind this person can't post (an update with no startup yet).
  const asked = watch("type");
  const type = kinds.some((kind) => kind.type === asked) ? asked : "FOUNDER_POST";

  // Closing the window by accident keeps what was written: an outline only
  // replaces an empty box or an untouched outline, and only posting clears it.
  const outline = useRef("");
  useEffect(() => {
    if (!start) return;
    setValue("type", start.type);
    if (getValues("body") === outline.current) {
      outline.current = start.body ?? "";
      setValue("body", outline.current);
    }
  }, [start, setValue, getValues]);

  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    if (outline.current && getValues("body") === outline.current) {
      setError("body", { message: "Fill in the outline, or clear it and use your own words." });
      return;
    }
    setValue("type", type);
    setValue("pollOptions", type === "POLL" ? pollOptions.map((option) => option.trim()).filter(Boolean) : undefined);
    return handleSubmit(async (data) => {
      const isEvent = type === "EVENT";
      try {
        await createPost.mutateAsync({
          ...data,
          startupId: type === "STARTUP_UPDATE" ? startupId : undefined,
          eventStartsAt: isEvent ? localInputToIso(data.eventStartsAt) : undefined,
          eventLocation: isEvent ? data.eventLocation || undefined : undefined,
          eventUrl: isEvent ? data.eventUrl : undefined,
        });
      } catch {
        return; // the reason is already on screen as a toast; keep what they typed
      }
      outline.current = "";
      reset(EMPTY_POST);
      setPollOptions(EMPTY_POLL);
      onClose();
    })();
  };

  return (
    <Dialog
      open={start !== null}
      onOpenChange={(open) => !open && onClose()}
      title="New post"
      className="max-w-xl"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={() => submit()} isLoading={createPost.isPending}>
            Post
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="flex flex-col gap-6">
        <div className="flex items-center gap-3">
          <Avatar name={viewer.fullName} src={externalHref(viewer.avatarUrl)} />
          <div className="min-w-0">
            <p className="title-4 truncate">{viewer.fullName}</p>
            <p className="caption-5">
              {viewer.role === "FOUNDER" || viewer.role === "ADMIN" || viewer.isDemo || foundersCanSee(viewer.role)
                ? "Every member can see this"
                : "Every member except founders can see this for now"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1 sm:gap-2" role="group" aria-label="Kind of post">
          {kinds.map((kind) => (
            <button
              key={kind.type}
              type="button"
              aria-pressed={type === kind.type}
              onClick={() => {
                setValue("type", kind.type);
                clearErrors();
              }}
              className={cn(
                kindClass,
                type === kind.type
                  ? "bg-brand-100 text-brand-800 dark:bg-brand-950 dark:text-brand-200"
                  : "text-text-secondary hover:bg-background-secondary hover:text-text-primary",
              )}
            >
              <kind.icon className="hidden h-4 w-4 sm:block" aria-hidden="true" />
              {kind.label}
            </button>
          ))}
        </div>

        <Textarea
          aria-label={PROMPT[type]}
          placeholder={PROMPT[type]}
          rows={type === "FOUNDER_POST" || type === "STARTUP_UPDATE" ? 7 : 3}
          maxLength={5000}
          className="sm:text-base"
          error={errors.body?.message}
          {...register("body")}
        />

        {type === "POLL" && (
          <PollOptionFields
            options={pollOptions}
            onChange={(options) => {
              setPollOptions(options);
              clearErrors("pollOptions");
            }}
            error={errors.pollOptions?.message}
          />
        )}

        {type === "EVENT" && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Starts at" type="datetime-local" min={nowForLocalInput()} error={errors.eventStartsAt?.message} {...register("eventStartsAt")} />
            <Input label="Place (optional)" placeholder="Online, or an address" maxLength={200} {...register("eventLocation")} />
            <div className="sm:col-span-2">
              <Input label="Link to join or sign up (optional)" placeholder="https://…" error={errors.eventUrl?.message} {...register("eventUrl")} />
            </div>
          </div>
        )}
      </form>
    </Dialog>
  );
}
