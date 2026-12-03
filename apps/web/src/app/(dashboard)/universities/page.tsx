"use client";

import { useCurrentUser, useUniversities } from "@vittamhub/api-client";
import { isSignupOpen, UserRole, type UniversitySearchFilters } from "@vittamhub/types";
import { Avatar, Badge, Button, Card, EmptyState, Input } from "@vittamhub/ui";
import { ArrowRight, Lightbulb, School, Search } from "@vittamhub/ui/icons";
import Link from "next/link";
import { useEffect, useState } from "react";

import { VerifiedBadge } from "@/components/VerifiedBadge";
import { CardGridSkeleton } from "@/components/dashboard/CardGridSkeleton";
import { ComingSoonPanel, DemoPreviewNote } from "@/components/dashboard/ComingSoonPanel";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { INSTITUTION_TYPE_LABEL } from "@/lib/signup-options";

/**
 * Campus startup cells: each card says which cell it is, the departments
 * behind it, and what students can join.
 */
export default function UniversitiesDirectoryPageGate() {
  const { data: user } = useCurrentUser();
  if (!user) return <CardGridSkeleton />;
  const open = isSignupOpen(UserRole.UNIVERSITY);
  // Founders see what's coming until sign-up opens; the shared demo accounts (and other roles) keep the directory as a preview.
  if (!open && !user.isDemo && user.role === UserRole.FOUNDER) return <ComingSoon />;
  return <UniversitiesDirectoryPage preview={!open && !!user.isDemo} />;
}

function ComingSoon() {
  return (
    <div className="flex flex-col gap-12">
      <PageHeader photo="campus" title="Universities" description="University sign-up opens soon. VittamHub is open to founders first, students included." />
      <ComingSoonPanel
        title="Universities and E-cells join VittamHub next"
        description={<p>When they do, you&apos;ll see campus startup cells and E-cells, the programmes they run for student founders, and the departments behind them.</p>}
        howItWillWork={[
          "Each institution lists its startup cell or incubation centre and what students can join.",
          "Search by university or startup cell.",
          "Students keep building their own startup profile as founders, as they can today.",
        ]}
        actions={
          <Button variant="secondary" asChild>
            <Link href="/founder/mentorship">Find a mentor meanwhile</Link>
          </Button>
        }
      />
    </div>
  );
}

function UniversitiesDirectoryPage({ preview }: { preview: boolean }) {
  const [filters, setFilters] = useState<UniversitySearchFilters>({ page: 1, pageSize: 20 });
  const [search, setSearch] = useState("");
  const { data, isLoading } = useUniversities(filters);
  const items = data?.items ?? [];
  const filtered = !!filters.query;

  // Search as the visitor types, without a request per keystroke.
  useEffect(() => {
    const timer = setTimeout(() => setFilters((current) => ({ ...current, query: search.trim() || undefined, page: 1 })), 300);
    return () => clearTimeout(timer);
  }, [search]);

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        photo="campus"
        title="Universities"
        description="Campus startup cells and E-cells: the programmes they run for student founders, and the departments behind them."
      />

      {preview && <DemoPreviewNote>A preview on a demo account: these are demo institutions, not real ones. Sign-up for real universities opens soon.</DemoPreviewNote>}

      <div className="flex flex-col gap-2">
        <div className="relative w-full sm:max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary" aria-hidden="true" />
          <Input
            aria-label="Search universities"
            placeholder="Search by university or startup cell"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {!isLoading && (
        <p className="caption-5 -mt-6">
          {data?.totalItems ?? 0} {filtered ? "match" : "listed"}
        </p>
      )}

      {isLoading ? (
        <CardGridSkeleton />
      ) : items.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((university) => (
            <Link
              key={university.id}
              href={`/universities/${university.id}`}
              className="group rounded-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
            >
              <Card interactive className="flex h-full flex-col gap-4">
                <div className="flex items-start gap-4">
                  <Avatar name={university.institutionName} src={university.logoUrl} size="md" className="rounded-button" />
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <h3 className="title-3 truncate">{university.institutionName}</h3>
                      <VerifiedBadge status={university.verificationStatus} />
                    </div>
                    <p className="caption-5 line-clamp-2">
                      {[university.incubationCellName, university.affiliationType && (INSTITUTION_TYPE_LABEL[university.affiliationType] ?? university.affiliationType)]
                        .filter(Boolean)
                        .join(" · ") || "University"}
                    </p>
                  </div>
                </div>

                {university.departments.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {university.departments.slice(0, 3).map((department) => (
                      <Badge key={department} variant="brand">
                        {department}
                      </Badge>
                    ))}
                    {university.departments.length > 3 && <Badge variant="neutral">+{university.departments.length - 3} more</Badge>}
                  </div>
                )}

                {university.programsOffered.length > 0 && (
                  <ul className="flex flex-col gap-1.5 rounded-button bg-background-secondary p-4">
                    {university.programsOffered.slice(0, 2).map((programme) => (
                      <li key={programme} className="flex items-center gap-2 body-6 text-text-primary">
                        <Lightbulb className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
                        <span className="truncate">{programme}</span>
                      </li>
                    ))}
                    {university.programsOffered.length > 2 && (
                      <li className="caption-5 pl-6">+{university.programsOffered.length - 2} more</li>
                    )}
                  </ul>
                )}

                <div className="mt-auto flex items-center justify-end border-t border-border pt-4">
                  <span className="flex items-center gap-1 text-sm font-semibold text-brand-primary">
                    View campus page <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={School}
          title={filtered ? "No universities match that yet" : "No universities listed yet"}
          description={filtered ? "Try another word, or clear the search to see every campus." : "Universities appear here as soon as they publish a profile."}
        />
      )}
    </div>
  );
}
