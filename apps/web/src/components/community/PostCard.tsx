"use client";

import {
  useAddComment,
  useBookmarkPost,
  useLikePost,
  usePostComments,
  useRemovePost,
  useRsvpToEvent,
  useVotePoll,
  type PostWithRelations,
} from "@vittamhub/api-client";
import type { User } from "@vittamhub/types";
import { Avatar, Button, Card, Dialog, Input, Skeleton } from "@vittamhub/ui";
import { Bookmark, Check, ExternalLink, Heart, MapPin, MessageSquare, Trash2 } from "@vittamhub/ui/icons";
import { formatRelativeTime } from "@vittamhub/utils";
import Link from "next/link";
import { useState, type FormEvent } from "react";

import { DateTile } from "@/components/dashboard/DateTile";
import { POST_TYPE_LABEL } from "@/components/dashboard/home/CommunityPreview";
import { externalHref } from "@/lib/safe-url";
import { cn } from "@/lib/utils";

import { splitPost } from "./post-text";

/** Like, comment, save: words beside the icon, and a count only once there is something to count. */
const actionClass = (on = false) =>
  cn(
    "tap-target inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action",
    on
      ? "bg-brand-100 text-brand-800 dark:bg-brand-950 dark:text-brand-200"
      : "bg-background-secondary text-text-secondary hover:bg-action-soft hover:text-action-ink",
  );

function PostBody({ body }: { body: string }) {
  const { headline, text, isLong } = splitPost(body);
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col gap-2">
      {headline && <h2 className="title-1 break-words">{headline}</h2>}
      {text && (
        <p className={cn("whitespace-pre-wrap break-words text-base text-text-primary", isLong && !open && "line-clamp-6")}>{text}</p>
      )}
      {isLong && (
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="link-action tap-target w-fit text-sm">
          {open ? "Show less" : "Read more"}
        </button>
      )}
    </div>
  );
}

function PollBlock({ post, isAuthor }: { post: PostWithRelations; isAuthor: boolean }) {
  const votePoll = useVotePoll();
  const totalVotes = post.pollOptions.reduce((sum, option) => sum + option.voteCount, 0);
  const mostVotes = Math.max(...post.pollOptions.map((option) => option.voteCount));
  const hasVoted = post.pollOptions.some((option) => option.votedByMe);
  // The tally stays hidden until the reader has voted, so it can't sway the vote. Whoever asked can always see it.
  const showResults = hasVoted || isAuthor;

  return (
    <div className="flex flex-col gap-2">
      {post.pollOptions.map((option) => {
        const pct = totalVotes > 0 ? Math.round((option.voteCount / totalVotes) * 100) : 0;
        const leads = showResults && option.voteCount > 0 && option.voteCount === mostVotes;
        return (
          <button
            key={option.id}
            type="button"
            disabled={hasVoted || votePoll.isPending}
            onClick={() => votePoll.mutate(option.id)}
            className={cn(
              "group relative min-h-12 overflow-hidden rounded-button border px-4 py-3 text-left text-base text-text-primary transition-colors duration-200",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action disabled:cursor-default",
              option.votedByMe ? "border-brand-600" : "border-border",
              !hasVoted && "hover:border-action-300 hover:bg-action-soft",
            )}
          >
            {showResults && (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute inset-y-0 left-0 transition-[width] duration-500 ease-base",
                  leads ? "bg-brand-100 dark:bg-brand-900" : "bg-brand-50 dark:bg-brand-950",
                )}
                style={{ width: `${pct}%` }}
              />
            )}
            <span className="relative flex items-center justify-between gap-4">
              <span className={cn("flex min-w-0 items-center gap-3", leads && "font-semibold")}>
                {option.votedByMe ? (
                  <Check className="h-5 w-5 shrink-0 text-brand-700 dark:text-brand-300" aria-label="Your vote" />
                ) : (
                  !hasVoted && (
                    <span aria-hidden="true" className="h-5 w-5 shrink-0 rounded-full border-2 border-border transition-colors duration-200 group-hover:border-action" />
                  )
                )}
                <span className="min-w-0 break-words">{option.label}</span>
              </span>
              {showResults && <span className="font-numeric shrink-0 text-sm font-semibold">{pct}%</span>}
            </span>
          </button>
        );
      })}
      <p className="caption-2 pt-1">
        {totalVotes === 0 ? "No votes yet" : `${totalVotes} vote${totalVotes === 1 ? "" : "s"}`}
        {showResults ? "" : ". Pick one to see the results."}
      </p>
    </div>
  );
}

function EventBlock({ post }: { post: PostWithRelations }) {
  const rsvp = useRsvpToEvent();
  const link = externalHref(post.eventUrl);
  const starts = post.eventStartsAt ? new Date(post.eventStartsAt) : null;
  const isPast = !!starts && starts.getTime() < Date.now();

  return (
    <div className="flex flex-col gap-4 rounded-card bg-gradient-to-br from-brand-50 to-brand-100 p-4 dark:from-brand-950 dark:to-brand-900 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-4">
        {starts && <DateTile date={starts} size="lg" className={cn("bg-surface dark:bg-background", isPast && "text-text-secondary")} />}
        <div className="flex min-w-0 flex-col gap-1">
          {starts && (
            <p className="title-3">
              {starts.toLocaleDateString(undefined, { weekday: "long" })}, {starts.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}
            </p>
          )}
          {post.eventLocation && (
            <p className="caption-2 flex items-center gap-1.5">
              <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="min-w-0 break-words">{post.eventLocation}</span>
            </p>
          )}
          {link && (
            <a href={link} target="_blank" rel="noopener noreferrer nofollow" className="link-action tap-target flex w-fit items-center gap-1.5 text-sm">
              <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
              Open the event link
            </a>
          )}
        </div>
      </div>
      <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
        {(post._count.rsvps > 0 || isPast) && (
          <span className="caption-2">
            {post._count.rsvps > 0 && `${post._count.rsvps} ${isPast ? "said they'd go" : "going"}`}
            {post._count.rsvps > 0 && isPast && " · "}
            {isPast && "Already started"}
          </span>
        )}
        {!isPast && (
          <Button
            variant={post.isAttending ? "secondary" : "primary"}
            className="ml-auto"
            isLoading={rsvp.isPending}
            aria-pressed={post.isAttending}
            onClick={() => rsvp.mutate({ postId: post.id, attending: !post.isAttending })}
          >
            {post.isAttending && <Check className="h-4 w-4" aria-hidden="true" />}
            {post.isAttending ? "Going" : "I'm going"}
          </Button>
        )}
      </div>
    </div>
  );
}

function CommentThread({ postId, viewer }: { postId: string; viewer: User }) {
  const { data: comments, isLoading } = usePostComments(postId);
  const addComment = useAddComment(postId);
  const [body, setBody] = useState("");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const text = body.trim();
    if (!text || addComment.isPending) return;
    try {
      await addComment.mutateAsync({ body: text });
      setBody("");
    } catch {
      // shown as a toast; the draft stays in the box
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {isLoading && <Skeleton className="h-16 w-full rounded-card" />}
      {comments?.map((comment) => (
        <div key={comment.id} className="flex items-start gap-3">
          <Avatar size="sm" name={comment.author.fullName} src={externalHref(comment.author.avatarUrl)} className="mt-1" />
          <div className="min-w-0 rounded-card bg-background-secondary px-4 py-3">
            <p className="flex flex-wrap items-baseline gap-x-2">
              <span className="title-4">{comment.author.fullName}</span>
              <span className="caption-5">{formatRelativeTime(comment.createdAt)}</span>
            </p>
            <p className="mt-1 whitespace-pre-wrap break-words text-sm text-text-primary">{comment.body}</p>
          </div>
        </div>
      ))}
      <form onSubmit={submit} className="flex items-center gap-3">
        <Avatar size="sm" name={viewer.fullName} src={externalHref(viewer.avatarUrl)} />
        <Input
          aria-label="Write a comment"
          placeholder={comments?.length === 0 ? "Be the first to answer" : "Write a comment"}
          maxLength={2000}
          value={body}
          onChange={(event) => setBody(event.target.value)}
        />
        <Button type="submit" className="shrink-0 px-4 sm:px-6" disabled={!body.trim()} isLoading={addComment.isPending}>
          Send
        </Button>
      </form>
    </div>
  );
}

export function PostCard({ post, viewer }: { post: PostWithRelations; viewer: User }) {
  const likePost = useLikePost();
  const bookmarkPost = useBookmarkPost();
  const removePost = useRemovePost();
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const isAuthor = post.authorId === viewer.id;

  return (
    <Card className="flex flex-col gap-6 p-4 sm:p-8">
      <div className="flex items-center gap-4">
        <Avatar name={post.author.fullName} src={externalHref(post.author.avatarUrl)} className="h-12 w-12 text-base" />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-4">
            <p className="title-3 truncate">{post.author.fullName}</p>
            {/* An ordinary post needs no label; the other kinds say what they are. */}
            {post.type !== "FOUNDER_POST" && (
              <span className="shrink-0 text-sm font-semibold text-brand-700 dark:text-brand-300">
                {post.type === "STARTUP_UPDATE" ? "Update" : POST_TYPE_LABEL[post.type]}
              </span>
            )}
          </div>
          <p className="caption-2 truncate">
            {post.startup && (
              <>
                <Link href={`/startups/${post.startup.slug}`} className="link-action font-medium">
                  {post.startup.name}
                </Link>
                {" · "}
              </>
            )}
            {formatRelativeTime(post.createdAt)}
          </p>
        </div>
      </div>

      <PostBody body={post.body} />

      {post.type === "POLL" && <PollBlock post={post} isAuthor={isAuthor} />}
      {post.type === "EVENT" && <EventBlock post={post} />}

      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-pressed={post.isLiked}
          disabled={likePost.isPending}
          onClick={() => likePost.mutate(post.id)}
          className={actionClass(post.isLiked)}
        >
          <Heart className="h-4 w-4" fill={post.isLiked ? "currentColor" : "none"} aria-hidden="true" />
          Like{post._count.likes > 0 && <span className="font-numeric">{post._count.likes}</span>}
        </button>
        <button type="button" aria-expanded={commentsOpen} onClick={() => setCommentsOpen((open) => !open)} className={actionClass()}>
          <MessageSquare className="h-4 w-4" aria-hidden="true" />
          Comment{post._count.comments > 0 && <span className="font-numeric">{post._count.comments}</span>}
        </button>
        <span className="flex-1" />
        <button
          type="button"
          aria-pressed={post.isBookmarked}
          aria-label="Save post"
          disabled={bookmarkPost.isPending}
          onClick={() => bookmarkPost.mutate(post.id)}
          className={cn(actionClass(post.isBookmarked), "w-10 justify-center px-0")}
        >
          <Bookmark className="h-4 w-4" fill={post.isBookmarked ? "currentColor" : "none"} aria-hidden="true" />
        </button>
        {(isAuthor || viewer.role === "ADMIN") && (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            aria-label="Delete post"
            className={cn(actionClass(), "w-10 justify-center px-0 hover:bg-danger-50 hover:text-danger-700 dark:hover:bg-danger-500/10 dark:hover:text-danger-500")}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {commentsOpen && <CommentThread postId={post.id} viewer={viewer} />}

      <Dialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Delete this post?"
        description="Its comments, likes and votes go with it. This can't be undone."
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmDelete(false)}>
              Keep it
            </Button>
            <Button
              variant="danger"
              isLoading={removePost.isPending}
              onClick={() => removePost.mutate(post.id, { onSuccess: () => setConfirmDelete(false) })}
            >
              Delete
            </Button>
          </>
        }
      >
        <p className="line-clamp-3 whitespace-pre-wrap break-words text-sm text-text-secondary">{post.body}</p>
      </Dialog>
    </Card>
  );
}

/** A post's outline while the feed loads. */
export function PostCardSkeleton() {
  return (
    <Card className="flex flex-col gap-6 p-4 sm:p-8" aria-hidden="true">
      <div className="flex items-center gap-4">
        <Skeleton className="h-12 w-12 rounded-full" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-24" />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </div>
    </Card>
  );
}
