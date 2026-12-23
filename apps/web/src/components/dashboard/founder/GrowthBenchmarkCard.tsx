"use client";

import type { GrowthBenchmark } from "@vittamhub/api-client";
import { Card } from "@vittamhub/ui";
import { TrendingUp } from "@vittamhub/ui/icons";

import { INDUSTRY_LABEL, STAGE_LABEL, labelFor } from "@/lib/startup-options";

import { PanelTitle } from "../PageHeader";


/** Computed live from real peer traction data — never a canned number. See BenchmarkService for the minimum-sample-size honesty rule. */
export function GrowthBenchmarkCard({ benchmark }: { benchmark: GrowthBenchmark }) {
  return (
    <Card className="flex flex-col gap-4">
      <PanelTitle icon={TrendingUp} title="Growth benchmark" />

      {benchmark.percentile != null ? (
        <p className="text-sm text-text-primary">
          Your growth is in the top <span className="font-semibold">{100 - benchmark.percentile}%</span> of {labelFor(STAGE_LABEL, benchmark.stage)} stage{" "}
          {labelFor(INDUSTRY_LABEL, benchmark.industry)} startups on VittamHub, based on {benchmark.sampleSize} comparable peers.
        </p>
      ) : (
        <p className="text-sm text-text-secondary">{benchmark.reason ?? "Not enough data yet to benchmark your growth."}</p>
      )}
    </Card>
  );
}
