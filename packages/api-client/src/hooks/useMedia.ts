import { useQuery } from "@tanstack/react-query";

import { mediaApi } from "../endpoints/media";

/**
 * Whether files can be uploaded on this server. `true` until the API answers,
 * so a working setup never flashes "opens soon"; `false` once it says storage
 * isn't configured, so upload buttons can say so instead of failing.
 */
export function useUploadsEnabled(): boolean {
  const { data } = useQuery({ queryKey: ["media", "status"], queryFn: mediaApi.status, staleTime: 10 * 60_000, retry: 1 });
  return data?.uploadsEnabled ?? true;
}
