import { ProfileSchema, type Profile } from "@/lib/profile/schema";
import { withMatch, type FeedRow } from "@/lib/queries/feed";

/**
 * Synthetic data for the public demo (`/demo`). Nothing here comes from the database: the companies,
 * jobs and profile are made up. The fit scores are computed by the real scorer (`lib/match/score.ts`),
 * so the reasons shown are the same kind a signed-in user sees.
 */

export const DEMO_PROFILE: Profile = ProfileSchema.parse({
  name: "Demo profile",
  headline: "B.Tech IT graduate, 2026",
  graduationYear: 2026,
  experienceYears: 0,
  targetRoles: ["Business Analyst", "Data Analyst", "Implementation Analyst"],
  targetFamilies: ["data", "operations"],
  skills: ["SQL", "Excel", "Python", "Jira", "Communication", "English"],
  workCountries: ["IN"],
});

const HOUR = 3_600_000;

type Seed = Omit<FeedRow, "postedAt" | "applyUrl" | "payProvenance" | "match"> & { hoursAgo: number };

const SEEDS: Seed[] = [
  {
    id: 900001, title: "Junior Business Analyst", companyName: "Example Retail Co (sample)", source: "greenhouse",
    locations: [{ raw: "Remote, India", city: null, region: null, country: "IN" }],
    remoteType: "remote", eligibilityScope: "countries", eligibleCountries: ["IN"],
    payMin: null, payMax: null, payCurrency: null, payPeriod: null, seniority: "Entry level",
    indiaReason: "the posting names India", labels: [],
    descriptionSnippet: "Work with stakeholders to gather requirements. Write user stories in Jira. Analyse data with SQL and Excel. Strong communication and fluent English.",
    experienceMin: 0, experienceMax: 1, roleFamily: "data",
    skills: [{ skill: "sql", importance: "must" }, { skill: "excel", importance: "must" }, { skill: "jira", importance: "must" }, { skill: "communication", importance: "nice" }],
    hoursAgo: 20,
  },
  {
    id: 900002, title: "Data Analyst (Graduate)", companyName: "Sample Analytics Ltd (sample)", source: "lever",
    locations: [{ raw: "Remote", city: null, region: null, country: null }],
    remoteType: "remote", eligibilityScope: "worldwide", eligibleCountries: [],
    payMin: 600000, payMax: 800000, payCurrency: "INR", payPeriod: "year", seniority: "Entry level",
    indiaReason: "open worldwide, with no work-authorisation requirement", labels: ["night_shift"],
    descriptionSnippet: "Build dashboards in Power BI. Query data with SQL and Python. Clean data in Excel. New graduates welcome.",
    experienceMin: 0, experienceMax: 0, roleFamily: "data",
    skills: [{ skill: "sql", importance: "must" }, { skill: "python", importance: "must" }, { skill: "power-bi", importance: "must" }, { skill: "excel", importance: "nice" }],
    hoursAgo: 70,
  },
  {
    id: 900003, title: "Implementation Specialist", companyName: "Demo Commerce Inc (sample)", source: "ashby",
    locations: [{ raw: "Remote, APAC", city: null, region: "APAC", country: null }],
    remoteType: "remote", eligibilityScope: "regions", eligibleCountries: [],
    payMin: null, payMax: null, payCurrency: null, payPeriod: null, seniority: null,
    indiaReason: "APAC includes India", labels: ["lang_nice:hindi"],
    descriptionSnippet: "Onboard new customers onto our platform. Configure integrations, run user acceptance testing and write documentation. 1-2 years of experience is a plus.",
    experienceMin: 1, experienceMax: 2, roleFamily: "operations",
    skills: [{ skill: "communication", importance: "must" }, { skill: "jira", importance: "nice" }, { skill: "excel", importance: "nice" }],
    hoursAgo: 120,
  },
];

/** The demo feed, scored against the demo profile, best fit first. */
export function demoRows(now: Date = new Date()): FeedRow[] {
  return SEEDS.map(({ hoursAgo, ...seed }) =>
    withMatch(
      { ...seed, postedAt: new Date(now.getTime() - hoursAgo * HOUR).toISOString(), applyUrl: null, payProvenance: "stated" },
      DEMO_PROFILE,
    ),
  ).sort((a, b) => (b.match?.score ?? 0) - (a.match?.score ?? 0));
}
