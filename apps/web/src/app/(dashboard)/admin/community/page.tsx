"use client";

import { useAdminPosts, useAdminRemovePost } from "@vittamhub/api-client";
import type { AdminPostListFilters, AdminPostSummary } from "@vittamhub/types";
import { Badge, Button, Card, Dialog, EmptyState, ErrorState, Input, Textarea, useToast } from "@vittamhub/ui";
import { MessageSquareText } from "@vittamhub/ui/icons";
import { useState } from "react";

import { ListRowsSkeleton } from "@/components/dashboard/ListRowsSkeleton";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { POST_TYPE_LABEL, ROLE_LABEL } from "@/components/dashboard/admin/labels";
import { formatDateTime } from "@/lib/datetime";

function RemovePostDialog({ post, onClose }: { post: AdminPostSummary | null; onClose: () => void }) {
  const removePost = useAdminRemovePost();
  const { toast } = useToast();
  const [reason, setReason] = useState("");

  const close = () => {
    setReason("");
    onClose();
  };

  const submit = () => {
    if (!post) return;
    removePost.mutate(
      { id: post.id, input: { reason: reason.trim() } },
      {
        onSuccess: () => {
          toast({ variant: "success", title: "Post removed" });
          close();
        },
      },
    );
  };

  return (
    <Dialog
      open={!!post}
      onOpenChange={(open) => !open && close()}
      title="Remove this post?"
      description="It's deleted for everyone, with its comments and likes. Your note and the first lines of the post are kept in the activity log."
      footer={
        <>
          <Button variant="ghost" onClick={close}>
            Cancel
          </Button>
          <Button variant="danger" onClick={submit} isLoading={removePost.isPending} disabled={reason.trim().length < 3}>
            Remove post
          </Button>
        </>
      }
    >
      <Textarea
        label="Why? (only admins see this)"
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        maxLength={500}
        rows={3}
        placeholder="For example: advertising, not a founder update"
      />
    </Dialog>
  );
}

export default function AdminCommunityPage() {
  const [filters, setFilters] = useState<AdminPostListFilters>({ page: 1, pageSize: 20 });
  const [removing, setRemoving] = useState<AdminPostSummary | null>(null);
  const { data, isLoading, isError, refetch, isFetching } = useAdminPosts(filters);
  const items = data?.items ?? [];
  const page = filters.page ?? 1;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Community posts"
        description="Every member's posts, newest first, including ones a founder can't see yet. Remove anything that's spam, abusive or misleading."
      />

      <div className="max-w-sm">
        <Input
          label="Search"
          placeholder="Words in the post, author name or email"
          value={filters.query ?? ""}
          onChange={(e) => setFilters({ ...filters, query: e.target.value || undefined, page: 1 })}
        />
      </div>

      {isLoading ? (
        <ListRowsSkeleton count={5} />
      ) : isError ? (
        <ErrorState title="Couldn't load posts" onRetry={() => refetch()} />
      ) : items.length > 0 ? (
        <>
          <ul className="flex flex-col gap-4">
            {items.map((post) => (
              <li key={post.id}>
                <Card className="flex flex-col gap-4">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-text-primary">{post.author.fullName}</p>
                      <p className="truncate text-xs text-text-secondary">
                        {post.author.email} · {formatDateTime(post.createdAt)}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="brand">{ROLE_LABEL[post.author.role] ?? post.author.role}</Badge>
                      <Badge variant="neutral">{POST_TYPE_LABEL[post.type] ?? post.type}</Badge>
                      {post.author.suspended && <Badge variant="danger">Author suspended</Badge>}
                    </div>
                  </div>
                  <p className="line-clamp-6 whitespace-pre-line text-sm text-text-primary">{post.body}</p>
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <span className="text-xs text-text-secondary">
                      {post.comments} {post.comments === 1 ? "comment" : "comments"} · {post.likes} {post.likes === 1 ? "like" : "likes"}
                    </span>
                    <Button size="sm" variant="secondary" onClick={() => setRemoving(post)}>
                      Remove
                    </Button>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
          {data && data.totalPages > 1 && (
            <div className="flex items-center justify-between gap-4">
              <Button size="sm" variant="secondary" disabled={page <= 1 || isFetching} onClick={() => setFilters({ ...filters, page: page - 1 })}>
                Previous
              </Button>
              <span className="text-xs text-text-secondary">
                Page {page} of {data.totalPages}
              </span>
              <Button
                size="sm"
                variant="secondary"
                disabled={page >= data.totalPages || isFetching}
                onClick={() => setFilters({ ...filters, page: page + 1 })}
              >
                Next
              </Button>
            </div>
          )}
        </>
      ) : (
        <EmptyState icon={MessageSquareText} title="No posts" description={filters.query ? "Nothing matches that search." : "Nobody has posted in the community yet."} />
      )}

      <RemovePostDialog post={removing} onClose={() => setRemoving(null)} />
    </div>
  );
}
