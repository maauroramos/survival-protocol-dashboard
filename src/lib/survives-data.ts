export type TokenStatus = "survivor" | "active" | "frozen" | "fallen" | "champion";

export interface Team {
  code: string;
  name: string;
  flag: string; // emoji
  status: TokenStatus;
  price: number;
  liquidity: number; // 0-100
  marketCap: number;
  holders: number;
  change24h: number;
}

export interface Group {
  letter: string;
  color: string; // tailwind-friendly hsl
  teams: Team[];
}

const mk = (
  code: string,
  name: string,
  flag: string,
  status: TokenStatus = "active",
  i = 0,
): Team => ({
  code,
  name,
  flag,
  status,
  price: +(0.001 + (i % 9) * 0.0003 + ((i * 31) % 100) * 0.00002).toFixed(5),
  liquidity: 30 + ((i * 17) % 65),
  marketCap: 50000 + ((i * 41319) % 950000),
  holders: 1200 + ((i * 137) % 9800),
  change24h: +(((i * 7) % 40) - 20 + ((i * 13) % 7) * 0.5).toFixed(2),
});

export const groups: Group[] = [
  { letter: "A", color: "oklch(0.7 0.22 145)", teams: [
    mk("RSA","South Africa","🇿🇦","survivor",1),
    mk("MEX","Mexico","🇲🇽","active",2),
    mk("KOR","South Korea","🇰🇷","active",3),
    mk("CZE","Czechia","🇨🇿","fallen",4),
  ]},
  { letter: "B", color: "oklch(0.6 0.24 25)", teams: [
    mk("CAN","Canada","🇨🇦","active",5),
    mk("BIH","Bosnia","🇧🇦","active",6),
    mk("QAT","Qatar","🇶🇦","frozen",7),
    mk("SUI","Switzerland","🇨🇭","active",8),
  ]},
  { letter: "C", color: "oklch(0.5 0.27 270)", teams: [
    mk("BRA","Brazil","🇧🇷","survivor",9),
    mk("MAR","Morocco","🇲🇦","active",10),
    mk("HAI","Haiti","🇭🇹","fallen",11),
    mk("SCO","Scotland","🏴","fallen",12),
  ]},
  { letter: "D", color: "oklch(0.5 0.27 300)", teams: [
    mk("USA","United States","🇺🇸","survivor",13),
    mk("PAR","Paraguay","🇵🇾","active",14),
    mk("AUS","Australia","🇦🇺","active",15),
    mk("TUR","Türkiye","🇹🇷","fallen",16),
  ]},
  { letter: "E", color: "oklch(0.7 0.2 50)", teams: [
    mk("CIV","Ivory Coast","🇨🇮","active",17),
    mk("GER","Germany","🇩🇪","survivor",18),
    mk("CUW","Curaçao","🇨🇼","frozen",19),
    mk("ECU","Ecuador","🇪🇨","active",20),
  ]},
  { letter: "F", color: "oklch(0.68 0.15 180)", teams: [
    mk("NED","Netherlands","🇳🇱","survivor",21),
    mk("JPN","Japan","🇯🇵","active",22),
    mk("SWE","Sweden","🇸🇪","active",23),
    mk("TUN","Tunisia","🇹🇳","fallen",24),
  ]},
  { letter: "G", color: "oklch(0.5 0.27 260)", teams: [
    mk("NZL","New Zealand","🇳🇿","active",25),
    mk("BEL","Belgium","🇧🇪","survivor",26),
    mk("EGY","Egypt","🇪🇬","active",27),
    mk("IRN","Iran","🇮🇷","frozen",28),
  ]},
  { letter: "H", color: "oklch(0.6 0.22 145)", teams: [
    mk("KSA","Saudi Arabia","🇸🇦","active",29),
    mk("ESP","Spain","🇪🇸","survivor",30),
    mk("CPV","Cape Verde","🇨🇻","active",31),
    mk("URU","Uruguay","🇺🇾","active",32),
  ]},
  { letter: "I", color: "oklch(0.55 0.26 20)", teams: [
    mk("FRA","France","🇫🇷","survivor",33),
    mk("SEN","Senegal","🇸🇳","active",34),
    mk("IRQ","Iraq","🇮🇶","frozen",35),
    mk("NOR","Norway","🇳🇴","fallen",36),
  ]},
  { letter: "J", color: "oklch(0.5 0.27 295)", teams: [
    mk("ALG","Algeria","🇩🇿","active",37),
    mk("ARG","Argentina","🇦🇷","survivor",38),
    mk("AUT","Austria","🇦🇹","active",39),
    mk("JOR","Jordan","🇯🇴","fallen",40),
  ]},
  { letter: "K", color: "oklch(0.7 0.22 50)", teams: [
    mk("POR","Portugal","🇵🇹","survivor",41),
    mk("COD","DR Congo","🇨🇩","fallen",42),
    mk("UZB","Uzbekistan","🇺🇿","active",43),
    mk("COL","Colombia","🇨🇴","fallen",44),
  ]},
  { letter: "L", color: "oklch(0.68 0.15 180)", teams: [
    mk("ENG","England","🏴󠁧󠁢󠁥󠁮󠁧󠁿","survivor",45),
    mk("CRO","Croatia","🇭🇷","active",46),
    mk("GHA","Ghana","🇬🇭","active",47),
    mk("PAN","Panama","🇵🇦","frozen",48),
  ]},
];

export const allTeams: Team[] = groups.flatMap((g) => g.teams);

// FIFA/3-letter code -> ISO 3166-1 alpha-2 (flagcdn slug)
const ISO_MAP: Record<string, string> = {
  RSA: "za", MEX: "mx", KOR: "kr", CZE: "cz",
  CAN: "ca", BIH: "ba", QAT: "qa", SUI: "ch",
  BRA: "br", MAR: "ma", HAI: "ht", SCO: "gb-sct",
  USA: "us", PAR: "py", AUS: "au", TUR: "tr",
  CIV: "ci", GER: "de", CUW: "cw", ECU: "ec",
  NED: "nl", JPN: "jp", SWE: "se", TUN: "tn",
  NZL: "nz", BEL: "be", EGY: "eg", IRN: "ir",
  KSA: "sa", ESP: "es", CPV: "cv", URU: "uy",
  FRA: "fr", SEN: "sn", IRQ: "iq", NOR: "no",
  ALG: "dz", ARG: "ar", AUT: "at", JOR: "jo",
  POR: "pt", COD: "cd", UZB: "uz", COL: "co",
  ENG: "gb-eng", CRO: "hr", GHA: "gh", PAN: "pa",
};

export const flagUrl = (code: string, w: number = 320): string => {
  const slug = ISO_MAP[code] ?? "un";
  return `https://flagcdn.com/w${w}/${slug}.png`;
};

export const liveFeed = [
  { team: "CZE", action: "ABSORBED", value: "$42,118" },
  { team: "BRA", action: "SURVIVED ROUND OF 32", value: "+18.4%" },
  { team: "ARG", action: "LIQUIDITY SPIKE", value: "$210k" },
  { team: "HAI", action: "FROZEN", value: "—" },
  { team: "USA", action: "TREASURY ABSORBED", value: "$88,902" },
  { team: "JOR", action: "FALLEN", value: "-100%" },
  { team: "ENG", action: "WHALE ENTRY", value: "$612k" },
  { team: "FRA", action: "SURVIVED", value: "+22.1%" },
];

// === Tournament phases ===
export type PhaseStatus = "completed" | "live" | "upcoming";
export interface Phase {
  key: string;
  label: string;
  date: string;
  matches: number;
  status: PhaseStatus;
}

export const phases: Phase[] = [
  { key: "group", label: "Group Stage", date: "Jun 11 — Jun 27", matches: 72, status: "live" },
  { key: "r32", label: "Round of 32", date: "Jun 30 — Jul 3", matches: 16, status: "upcoming" },
  { key: "qf", label: "Quarter Finals", date: "Jul 9 — Jul 11", matches: 8, status: "upcoming" },
  { key: "sf", label: "Semi Finals", date: "Jul 14 — Jul 15", matches: 4, status: "upcoming" },
  { key: "final", label: "Final", date: "Jul 19", matches: 1, status: "upcoming" },
];

// === Matches ===
export type MatchStatus = "live" | "upcoming" | "finished";
export interface Match {
  id: string;
  home: string; // team code
  away: string;
  group: string;
  kickoff: number; // unix ms
  venue: string;
  status: MatchStatus;
  homeScore?: number;
  awayScore?: number;
}

const now = Date.now();
const HOUR = 3600 * 1000;
const DAY = 24 * HOUR;

export const matches: Match[] = [
  { id: "m1", home: "BRA", away: "MAR", group: "C", kickoff: now + 2 * HOUR, venue: "MetLife · NJ", status: "upcoming" },
  { id: "m2", home: "USA", away: "PAR", group: "D", kickoff: now + 5 * HOUR, venue: "SoFi · LA", status: "upcoming" },
  { id: "m3", home: "ARG", away: "ALG", group: "J", kickoff: now + 8 * HOUR, venue: "Azteca · CDMX", status: "upcoming" },
  { id: "m4", home: "ENG", away: "CRO", group: "L", kickoff: now + 1 * DAY, venue: "BMO Field · Toronto", status: "upcoming" },
  { id: "m5", home: "ESP", away: "URU", group: "H", kickoff: now + 1 * DAY + 4 * HOUR, venue: "AT&T · Dallas", status: "upcoming" },
  { id: "m6", home: "FRA", away: "SEN", group: "I", kickoff: now + 2 * DAY, venue: "Lumen · Seattle", status: "upcoming" },
  { id: "m7", home: "GER", away: "ECU", group: "E", kickoff: now + 2 * DAY + 6 * HOUR, venue: "Mercedes · ATL", status: "upcoming" },
  { id: "m8", home: "POR", away: "UZB", group: "K", kickoff: now + 3 * DAY, venue: "Arrowhead · KC", status: "upcoming" },
  { id: "m9", home: "NED", away: "JPN", group: "F", kickoff: now + 3 * DAY + 5 * HOUR, venue: "Levi's · SF", status: "upcoming" },
  { id: "m10", home: "BEL", away: "EGY", group: "G", kickoff: now + 4 * DAY, venue: "Estadio · GDL", status: "upcoming" },
  { id: "m11", home: "RSA", away: "KOR", group: "A", kickoff: now + 4 * DAY + 8 * HOUR, venue: "MetLife · NJ", status: "upcoming" },
  { id: "m12", home: "CAN", away: "SUI", group: "B", kickoff: now + 5 * DAY, venue: "BC Place · Vancouver", status: "upcoming" },
];

// === Live activity events ===
export type EventKind = "absorbed" | "whale" | "freeze" | "fallen" | "spike" | "survived";
export interface ActivityEvent {
  id: string;
  kind: EventKind;
  team: string;
  message: string;
  value: string;
  timestamp: number; // unix ms
}

export const activityEvents: ActivityEvent[] = [
  { id: "e1", kind: "absorbed", team: "CZE", message: "treasury absorbed by BRA", value: "$42,118", timestamp: now - 30 * 1000 },
  { id: "e2", kind: "whale", team: "ENG", message: "whale entry detected", value: "$612k", timestamp: now - 2 * 60 * 1000 },
  { id: "e3", kind: "spike", team: "ARG", message: "liquidity spike +24%", value: "$210k", timestamp: now - 5 * 60 * 1000 },
  { id: "e4", kind: "freeze", team: "QAT", message: "frozen — no volume 6h", value: "—", timestamp: now - 12 * 60 * 1000 },
  { id: "e5", kind: "fallen", team: "JOR", message: "fallen, treasury distributed", value: "-100%", timestamp: now - 22 * 60 * 1000 },
  { id: "e6", kind: "survived", team: "FRA", message: "survived group rotation", value: "+22.1%", timestamp: now - 38 * 60 * 1000 },
  { id: "e7", kind: "absorbed", team: "HAI", message: "absorbed by SCO", value: "$18,420", timestamp: now - 55 * 60 * 1000 },
  { id: "e8", kind: "whale", team: "USA", message: "whale entry detected", value: "$1.2M", timestamp: now - 70 * 60 * 1000 },
  { id: "e9", kind: "spike", team: "POR", message: "MC pumped +18%", value: "$340k", timestamp: now - 95 * 60 * 1000 },
  { id: "e10", kind: "fallen", team: "NOR", message: "fallen below floor", value: "-100%", timestamp: now - 2 * HOUR },
  { id: "e11", kind: "survived", team: "GER", message: "survived round", value: "+12.3%", timestamp: now - 3 * HOUR },
  { id: "e12", kind: "freeze", team: "IRN", message: "frozen", value: "—", timestamp: now - 4 * HOUR },
];