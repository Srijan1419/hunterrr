import type { Metadata } from "next";
import Link from "next/link";
import { JobRow } from "@/components/feed/JobRow";
import styles from "@/components/feed/feed.module.css";
import shell from "@/components/shell/shell.module.css";
import { DEMO_PROFILE, demoRows } from "@/lib/demo/data";

export const metadata: Metadata = {
  title: "Demo | hunterrr",
  description: "A public demo of the Hunterrr job feed with made-up jobs. The real app is invite-only.",
};

// Dates are shown relative to now.
export const dynamic = "force-dynamic";

/**
 * Public demo of the Jobs feed. It uses synthetic data only (`lib/demo/data.ts`): no database, no session,
 * no personal data. The fit scores come from the real scorer.
 */
export default function DemoPage() {
  const rows = demoRows();
  return (
    <div className={shell.shell}>
    <main id="main" className={shell.main}>
    <div className={styles.page}>
      <div className={styles.head}>
        <h1 className={styles.title}>Hunterrr demo</h1>
        <span className={styles.count}>Sample data · {rows.length} made-up jobs</span>
      </div>
      <p className={styles.note}>
        This is a public demo with made-up companies and jobs. The real app is invite-only and reads live postings from
        company job boards. Jobs are scored for a sample profile ({DEMO_PROFILE.headline}; skills: {DEMO_PROFILE.skills.join(", ")})
        by the same code the real app uses. Open &quot;Why this score&quot; on a job to see the reasons.
      </p>
      <p className={styles.note}>
        Every job in the real feed is remote, open to someone in India, full-time, entry level and a real open posting.{" "}
        <a href="https://github.com/Srijan1419/hunterrr" target="_blank" rel="noopener noreferrer">Source on GitHub</a>
        {" · "}
        <Link href="/signin">Sign in (invite only)</Link>
      </p>
      <ul className={styles.list}>
        {rows.map((row) => (
          <JobRow key={row.id} row={row} demo />
        ))}
      </ul>
    </div>
    </main>
    <footer className={shell.footer}>Sample data only. No real companies or postings are shown on this page.</footer>
    </div>
  );
}
