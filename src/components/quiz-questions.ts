export interface QuizQuestion {
  qNumber: number;
  sourceItemNumber: number;
  situationTitle: string;
  situationLines: string[];
  questionBeforeBlank: string;
  questionAfterBlank: string;
  options: string[];
  correctAnswer: string;
  tetrominoClass: string;
  speechKeywords: string[];
  rationale: string;
}

const SAN_JOSE = [
  "Barangay San Jose shifted from a small farming village into a commercial and industrial hub.",
  "Native residents value farming ties; incoming factory workers prioritize access, safety, and public services.",
  "A local non-governmental organization plans a project to connect both groups.",
];
const MALIGAYA = [
  "Barangay Maligaya is a rural fishing village guided by elder councils and neighborly cooperation.",
  "Barangay Metro Heights is an urban gated subdivision run by a Homeowners Association and private contractors.",
];
const MABINI = [
  "A river in Barangay Mabini is polluted by household waste and factory runoff.",
  "Youth groups, local vendors, and researchers teamed up to restore the waterway.",
];
const YOUTH = (verb: string) => [
  `Typhoons cause flash floods in low-income coastal areas, ${verb} homes and livelihoods.`,
  "High school students in the humanities and social sciences strand started tree planting, flood alerts, and council advocacy.",
];

export const QUESTIONS_1_TO_10: QuizQuestion[] = [
  { qNumber: 1, sourceItemNumber: 1, situationTitle: "Barangay San Jose: Suburban Transition", situationLines: SAN_JOSE,
    questionBeforeBlank: "In Barangay San Jose, ",
    questionAfterBlank: " accurately contrasts formal government urban policies with citizen-led initiatives and social movements.",
    options: ["the Institutional Perspective versus Civil Society Perspective", "voluntary civic groups versus state zoning laws", "informal neighbor ties versus local markets", "individual psychology versus market competition"],
    correctAnswer: "the Institutional Perspective versus Civil Society Perspective",
    tetrominoClass: "bg-cyan-500 border-cyan-300 text-slate-950 shadow-cyan-500/40",
    speechKeywords: ["institutional", "civil society", "government", "citizen", "perspective"],
    rationale: "The Institutional Perspective focuses on formal government structures and policies, while Civil Society focuses on citizen-led initiatives and social movements." },
  { qNumber: 2, sourceItemNumber: 3, situationTitle: "Barangay San Jose: Suburban Transition", situationLines: SAN_JOSE,
    questionBeforeBlank: "Understanding local dynamics helps a future urban planner or social worker ", questionAfterBlank: ".",
    options: ["design inclusive programs respecting tradition while meeting modern needs", "prioritize new commercial demands over native residents", "assume economic growth automatically solves cultural gaps", "ask traditional residents to abandon old community norms"],
    correctAnswer: "design inclusive programs respecting tradition while meeting modern needs",
    tetrominoClass: "bg-emerald-500 border-emerald-300 text-slate-950 shadow-emerald-500/40",
    speechKeywords: ["inclusive", "tradition", "modern", "planner", "social worker"],
    rationale: "Inclusive planning respects traditional culture while addressing modern infrastructure and service needs." },
  { qNumber: 3, sourceItemNumber: 5, situationTitle: "Barangay San Jose: Suburban Transition", situationLines: SAN_JOSE,
    questionBeforeBlank: "Local non-government groups that represent community interests and advance welfare are called ", questionAfterBlank: ".",
    options: ["People's Organizations", "Municipal Councils", "Local Government Units", "National Agencies"],
    correctAnswer: "People's Organizations",
    tetrominoClass: "bg-purple-500 border-purple-300 text-white shadow-purple-500/40",
    speechKeywords: ["people", "organizations", "grassroots", "non-government"],
    rationale: "People's Organizations are local civil society groups representing community welfare without being part of the government." },
  { qNumber: 4, sourceItemNumber: 7, situationTitle: "Barangay Maligaya vs. Barangay Metro Heights", situationLines: MALIGAYA,
    questionBeforeBlank: "For a coastal resource program in Barangay Maligaya, planners should ", questionAfterBlank: ".",
    options: ["engage local fishers and elders to lead conservation and co-enforce rules", "replace elders with outside corporate managers", "impose strict urban subdivision rules on fishers", "skip local fishers and work only with regional offices"],
    correctAnswer: "engage local fishers and elders to lead conservation and co-enforce rules",
    tetrominoClass: "bg-amber-400 border-amber-200 text-slate-950 shadow-amber-400/40",
    speechKeywords: ["fishers", "elders", "conservation", "coastal", "co-enforce"],
    rationale: "Partnering with native fishers and traditional elders builds local ownership and effective conservation." },
  { qNumber: 5, sourceItemNumber: 9, situationTitle: "Barangay Maligaya vs. Barangay Metro Heights", situationLines: MALIGAYA,
    questionBeforeBlank: "Comparing Barangay Maligaya and Barangay Metro Heights mainly shows a ", questionAfterBlank: " community contrast.",
    options: ["Rural versus Urban", "Global versus Local", "Formal versus Informal", "Sectoral versus Spatial"],
    correctAnswer: "Rural versus Urban",
    tetrominoClass: "bg-rose-500 border-rose-300 text-white shadow-rose-500/40",
    speechKeywords: ["rural", "urban", "village", "subdivision"],
    rationale: "Barangay Maligaya is a rural fishing village, while Barangay Metro Heights is an urban gated subdivision." },
  { qNumber: 6, sourceItemNumber: 11, situationTitle: "Barangay Mabini: River Clean-Up Project", situationLines: MABINI,
    questionBeforeBlank: "In the river project, ",
    questionAfterBlank: " distinguishes obeying laws and paying taxes from voluntary collective problem-solving.",
    options: ["passive citizenship versus active citizenship", "environmental campaigns versus home recycling", "non-government groups versus military action", "elected officials versus appointed clerks"],
    correctAnswer: "passive citizenship versus active citizenship",
    tetrominoClass: "bg-blue-500 border-blue-300 text-white shadow-blue-500/40",
    speechKeywords: ["passive", "active", "citizenship", "voluntary", "taxes"],
    rationale: "Passive citizenship focuses on legal duties like obeying laws and paying taxes, while active citizenship involves voluntary collective action." },
  { qNumber: 7, sourceItemNumber: 13, situationTitle: "Barangay Mabini: River Clean-Up Project", situationLines: MABINI,
    questionBeforeBlank: "Solidarity in the River Clean-Up Project is best shown when ", questionAfterBlank: ".",
    options: ["youth, vendors, and waste pickers jointly run cleanups and sorting workshops", "a business pays a fine to keep dumping waste", "neighbors file lawsuits over riverbank lines", "someone posts complaints online without joining"],
    correctAnswer: "youth, vendors, and waste pickers jointly run cleanups and sorting workshops",
    tetrominoClass: "bg-lime-400 border-lime-200 text-slate-950 shadow-lime-400/40",
    speechKeywords: ["youth", "vendors", "waste pickers", "cleanups", "sorting", "jointly"],
    rationale: "Working together across youth, market vendors, and waste pickers embodies shared responsibility and solidarity." },
  { qNumber: 8, sourceItemNumber: 15, situationTitle: "Barangay Mabini: River Clean-Up Project", situationLines: MABINI,
    questionBeforeBlank: "Mutual support, unity, and shared responsibility in community action define ", questionAfterBlank: ".",
    options: ["Solidarity", "Sovereignty", "Autonomy", "Individualism"],
    correctAnswer: "Solidarity",
    tetrominoClass: "bg-orange-500 border-orange-300 text-slate-950 shadow-orange-500/40",
    speechKeywords: ["solidarity", "unity", "mutual support", "shared responsibility"],
    rationale: "Solidarity emphasizes unity, mutual support, and collective responsibility among society members." },
  { qNumber: 9, sourceItemNumber: 17, situationTitle: "Youth for Climate Resiliency", situationLines: YOUTH("harming"),
    questionBeforeBlank: "Marginalized communities face heavier environmental harm mainly because of ", questionAfterBlank: ".",
    options: ["limited funds, weaker infrastructure, and less say in decisions", "lack of interest in better living conditions", "rules blocking low-income areas from disaster aid", "a preference for living in high-risk zones"],
    correctAnswer: "limited funds, weaker infrastructure, and less say in decisions",
    tetrominoClass: "bg-teal-400 border-teal-200 text-slate-950 shadow-teal-400/40",
    speechKeywords: ["limited funds", "infrastructure", "decision", "marginalized", "vulnerable"],
    rationale: "Limited financial resources, weak infrastructure, and low political voice heighten vulnerability to hazards." },
  { qNumber: 10, sourceItemNumber: 19, situationTitle: "Youth for Climate Resiliency", situationLines: YOUTH("damaging"),
    questionBeforeBlank: "In social science, youth in community action serve primarily as ", questionAfterBlank: ".",
    options: ["key drivers of social change, innovation, and mobilization", "passive receivers of government aid and charity", "replacements for local lawmakers passing rules", "managers of major city infrastructure funds"],
    correctAnswer: "key drivers of social change, innovation, and mobilization",
    tetrominoClass: "bg-fuchsia-500 border-fuchsia-300 text-white shadow-fuchsia-500/40",
    speechKeywords: ["drivers", "change", "innovation", "mobilization", "youth"],
    rationale: "Social science views youth as active catalysts for social change, innovation, and community mobilization." },
];
