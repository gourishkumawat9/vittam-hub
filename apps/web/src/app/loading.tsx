import { LoadingBar, StatusScreen } from "@/components/StatusScreen";

/**
 * Root-level Suspense fallback. Route segments should generally ship their
 * own `loading.tsx` with a skeleton shaped like the real content; this one
 * is the last-resort fallback for the app shell itself. It is the site's
 * loading page: the main photograph beside the logo and a moving bar. It
 * fades in after a moment, so quick navigations don't flash it.
 */
export default function RootLoading() {
  return (
    <div className="animate-appear-delayed">
      <StatusScreen title="Getting things ready" description="Opening VittamHub for you.">
        <LoadingBar label="Loading VittamHub" />
      </StatusScreen>
    </div>
  );
}
