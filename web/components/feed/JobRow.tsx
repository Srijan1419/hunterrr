import Link from "next/link";
import { Chip } from "@/components/atlas/Chip";
import { MatchDial } from "@/components/atlas/MatchDial";
import { ScoreBar } from "@/components/atlas/ScoreBar";
import { SaveButton } from "@/components/tracker/SaveButton";
import type { FeedRow } from "@/lib/queries/feed";
import { formatEligibility, formatLocation, formatPay, formatPosted } from "@/lib/feed-format";
import styles from "./feed.module.css";

const REMOTE_LABEL = { remote: "Remote", hybrid: "Hybrid", onsite: "On-site" } as const;

/** Aggregator sources must be named next to the job (attribution is a term of their APIs). */
export const SOURCE_VIA: Record<string, string> = { himalayas: "Himalayas" };

/** Soft labels from the decision layer, in plain words. Unknown labels are not shown. */
export function labelText(label: string): string | null {
  const fixed: Record<string, string> = {
    night_shift: "US-hours overlap", freelance: "Freelance / contract", occasional_office: "Occasional office visits",
    remote_unverified: "Remote per Himalayas; the posting does not say so",
  };
  if (fixed[label]) return fixed[label];
  const m = /^lang_nice:([a-z]+)$/.exec(label);
  return m ? `${m[1][0].toUpperCase()}${m[1].slice(1)} is a plus` : null;
}

/** Up to two initials from the company name ("Acme Corp" -> "AC"); "?" when the company is unknown. */
export function initials(name: string | null): string {
  const words = (name ?? "").replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  const letters = words.length === 1 ? words[0].slice(0, 2) : words[0][0] + words[1][0];
  return letters.toUpperCase();
}

/** One posting in the feed. Chips only appear for facts the posting states; nothing is guessed. */
/** `demo` renders a sample job: no detail link, no apply link and no Save button (the public demo has no session). */
export function JobRow({ row, now, saved = false, demo = false }: { row: FeedRow; now?: Date; saved?: boolean; demo?: boolean }) {
  const pay = formatPay(row);
  const eligibility = formatEligibility(row);
  const location = formatLocation(row);
  const posted = formatPosted(row.postedAt, now);
  // Matched and missing skills, visible without opening the breakdown (the feed is for scanning).
  const skillsNote = row.match && !row.match.blocked ? row.match.parts.find((p) => p.key === "skills")?.note ?? null : null;
  const ageHours = row.postedAt ? ((now ?? new Date()).getTime() - new Date(row.postedAt).getTime()) / 3_600_000 : null;
  const fresh = !demo && ageHours !== null && ageHours >= 0 && ageHours <= 48 && (row.match?.bucket === "strong" || row.match?.bucket === "worth");

  return (
    <li className={styles.row}>
      <span className={styles.mark} aria-hidden="true">{initials(row.companyName)}</span>
      <div className={styles.main}>
        <h2 className={styles.jobTitle}>
          {demo ? row.title : <Link href={`/jobs/${row.id}`} className={styles.titleLink} data-job-link>{row.title}</Link>}
        </h2>
        <div className={styles.meta}>
          {row.companyName ? <span>{row.companyName}</span> : null}
          {location ? <span>{location}</span> : null}
          {row.seniority ? <span>{row.seniority}</span> : null}
          {SOURCE_VIA[row.source] ? <span>via {SOURCE_VIA[row.source]}</span> : null}
        </div>
        {skillsNote ? <p className={styles.fitSkills}>{skillsNote}</p> : null}
        {row.match ? (
          <details className={styles.fit}>
            <summary className={styles.fitSummary}>
              <MatchDial score={row.match.score} size={36} />
              <span>
                {row.match.blocked ? <span className={styles.fitBlocked}>{row.match.blocked}</span> : "Why this score"}
              </span>
            </summary>
            <div className={styles.fitBody}>
              {row.match.parts.map((p) => (
                <div key={p.key} className={styles.fitPart}>
                  <ScoreBar label={p.label} points={p.points} max={p.max} />
                  <span className={styles.fitNote}>{p.note}</span>
                </div>
              ))}
              {row.match.flags.length > 0 ? (
                <p className={styles.fitFlags}>Not counted (not stated): {row.match.flags.join(" · ")}</p>
              ) : null}
            </div>
          </details>
        ) : null}
        <div className={styles.chips}>
          {row.match?.bucket === "strong" ? <Chip tone="ok">Strong fit</Chip> : null}
          {row.match?.bucket === "worth" ? <Chip>Worth a shot</Chip> : null}
          {fresh ? <Chip tone="ok">Apply today</Chip> : null}
          {row.remoteType ? (
            <Chip tone={row.remoteType === "remote" ? "ok" : "default"}>{REMOTE_LABEL[row.remoteType]}</Chip>
          ) : null}
          {eligibility ? <Chip tone={row.eligibilityScope === "worldwide" ? "ok" : "default"}>{eligibility}</Chip> : null}
          {row.indiaReason ? <Chip tone="ok">{`Open to India: ${row.indiaReason}`}</Chip> : null}
          {row.labels.map((l) => {
            const text = labelText(l);
            return text ? <Chip key={l}>{text}</Chip> : null;
          })}
        </div>
      </div>
      <div className={styles.side}>
        {pay ? <span className={styles.pay}>{pay}</span> : null}
        {posted ? <span className={styles.posted}>{posted}</span> : null}
        <div className={styles.actions}>
        {demo ? (
          <span className={styles.noApply}>Sample job</span>
        ) : row.applyUrl ? (
          <a
            className={styles.apply}
            href={row.applyUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Apply to ${row.title}`}
          >
            Apply
          </a>
        ) : (
          <span className={styles.noApply}>No apply link</span>
        )}
        {demo ? null : <SaveButton postingId={row.id} saved={saved} />}
        </div>
      </div>
    </li>
  );
}
