import { UserRole, type RegisterableRole } from "@vittamhub/types";
import { BarChart3, Bell, Building2, CalendarClock, ClipboardList, Compass, GraduationCap, Handshake, IdCard, Inbox, Kanban, Lightbulb, MessageCircle, MessageSquare, Network, Rocket, School, Send, Target, UserCircle } from "@vittamhub/ui/icons";
import type { IconComponent } from "@vittamhub/ui/icons";


import { TEAM_PHONE, type EarlyAccessAudience } from "@/data/contact";
import type { PhotoName } from "@/data/photos";

export type AudienceId = "founders" | "investors" | "mentors" | "incubators" | "universities";

export interface AudienceCapability {
  icon: IconComponent;
  title: string;
  description: string;
  /** Built, but it needs founders to see this role, which they can't yet (FOUNDER_VISIBLE_ROLES): labelled "Opening soon" until then. */
  opensWith?: UserRole;
}

export interface Audience {
  id: AudienceId;
  /** Photograph beside the hero (data/photos.ts). Sets the scene; never presented as a member. */
  photo: PhotoName;
  /** Short name for the nav, cards and footer. */
  label: string;
  /** "a founder", "an investor": for sentences like "Ready to join as …?" */
  singular: string;
  eyebrow: string;
  icon: IconComponent;
  /** The home page card. */
  cardTitle: string;
  cardBlurb: string;
  /** The /for/[audience] page. */
  heroTitle: string;
  heroIntro: string;
  metaDescription: string;
  /** Lowercase role for /register?role=… (matched case-insensitively there). */
  registerRole: string;
  /** The account type this page signs people up for; while its sign-up is closed the page says "opening soon". */
  role: RegisterableRole;
  /** Who the early-access email is from, while sign-up is closed. */
  earlyAccess?: EarlyAccessAudience;
  ctaLabel: string;
  capabilities: AudienceCapability[];
  steps: { title: string; description: string }[];
  faq: { question: string; answer: string }[];
}

/**
 * The five stakeholder groups live today (CLAUDE.md "Current scope"; the sixth
 * area, community, is a section on the home page). Every line describes a
 * feature that exists in the product now. No numbers, users or results are
 * claimed (CLAUDE.md §2), and verification is always automated (§6).
 */
export const AUDIENCES: Audience[] = [
  {
    id: "founders",
    photo: "foundersHero",
    label: "Founders",
    singular: "a founder",
    eyebrow: "For founders",
    icon: Rocket,
    cardTitle: "Start with an idea, registered or not",
    cardBlurb: "Tell your startup's story once, show your progress, and get a mentor who fits.",
    heroTitle: "Start with your idea. The company can come later.",
    heroIntro:
      "You don't need a registered company, a team or a pitch deck to begin. Put your idea into words, ask for a mentor who fits, share your progress with other founders, and be ready when investors look.",
    metaDescription:
      "Start your startup's profile with just an idea, before you register a company. Ask for a mentor, meet other founders and be found by investors. Free for founders.",
    registerRole: "founder",
    role: UserRole.FOUNDER,
    ctaLabel: "Create your founder profile",
    capabilities: [
      {
        icon: Lightbulb,
        title: "Start before you register",
        description: "A working name and a few lines are enough. Your profile simply says you aren't registered yet, and you update it when that changes.",
      },
      {
        icon: IdCard,
        title: "One startup profile",
        description: "Four short steps to publish. Add your team, traction and documents whenever you have them, and share one link.",
      },
      {
        icon: GraduationCap,
        title: "Mentor introductions",
        description:
          "Tell the VittamHub team what you need help with and we aim to match you with a mentor who fits, such as a professor from an IIM or IIT or an industry expert. There's no limit on how often you ask.",
      },
      {
        icon: Send,
        title: "Connect requests",
        description: "Reach an investor with a short introduction, your funding requirement and, if you like, a pitch deck, summary or demo link.",
        opensWith: UserRole.INVESTOR,
      },
      {
        icon: Building2,
        title: "Incubators and universities",
        description: "Browse incubation and acceleration programmes with their eligibility and application windows, and university startup cells.",
        opensWith: UserRole.INCUBATOR,
      },
      {
        icon: BarChart3,
        title: "Milestones and analytics",
        description: "Add milestones, see who viewed your profile, and post updates for the community.",
      },
    ],
    steps: [
      { title: "Create your account", description: "Say whether you have an idea, a startup or are a student. It's free and takes a minute." },
      { title: "Put it into words", description: "Four short steps: about you, your idea or startup, what you need, and publish." },
      {
        title: "Talk to a mentor",
        description: "Tell us what you're stuck on. The VittamHub team looks for a mentor who fits and introduces you.",
      },
      {
        title: "Show progress, get found",
        description: "Record milestones and share updates. Investors can already find your profile, and connect requests to them open soon.",
      },
    ],
    faq: [
      {
        question: "What stage does my startup need to be at?",
        answer: "Any stage, and you don't need a registered company. Many founders begin with only an idea; pick \"Exploring an idea\" when you sign up and the questions are worded for you.",
      },
      {
        question: "Is VittamHub free for founders?",
        answer:
          "Yes. The Free plan includes your profile, your Trust Score, mentor matching and the community, and a monthly allowance of investor connect requests once investor connect opens. Paid plans haven't launched, and every account will hear about them before anything changes.",
      },
      {
        question: "How do I find a mentor?",
        answer:
          `Through the VittamHub team, for now. Open Mentorship in your dashboard: it writes most of the email for you, with your stage and sector filled in, or call ${TEAM_PHONE.display}. We aim to match you with highly qualified mentors, such as professors from the IIMs and IITs and industry experts, based on what you need right now.`,
      },
      {
        question: "When can I reach investors?",
        answer:
          "Investors can already sign up and find startups in discovery. Sending them connect requests opens soon. Build your profile now: it's what investors see when they find you.",
      },
      {
        question: "Why can't I message an investor directly?",
        answer:
          "So investors can trust their inbox. Every first contact is a connect request with your introduction and funding requirement. Once the investor accepts, you can chat and schedule meetings.",
      },
      {
        question: "How does verification work?",
        answer:
          "It's worked out automatically from what you add, such as your documents, your work email and your profile details. Nobody approves or rejects profiles by hand.",
      },
    ],
  },
  {
    id: "investors",
    photo: "investorsHero",
    label: "Investors",
    singular: "an investor",
    eyebrow: "For investors",
    icon: Handshake,
    cardTitle: "Discover startups at every stage",
    cardBlurb: "Filter startup profiles by your thesis and review structured requests instead of cold pitches.",
    heroTitle: "Find your next investment, with the facts up front.",
    heroIntro:
      "Browse startup profiles from Idea to Scaling, filter by your thesis, and receive structured connect requests you can accept, decline or ignore. No founder can message you until you accept.",
    metaDescription:
      "Discover startups by stage and industry, receive structured connect requests, and manage your watchlist, pipeline and meetings in one place.",
    registerRole: "investor",
    role: UserRole.INVESTOR,
    earlyAccess: "investor",
    ctaLabel: "Create your investor profile",
    capabilities: [
      {
        icon: Compass,
        title: "Startup discovery",
        description: "Search and filter startup profiles by stage, industry and more, and save searches to come back to.",
      },
      {
        icon: Inbox,
        title: "Structured requests",
        description: "Each request arrives with an introduction, the funding requirement and any deck, summary or demo link. Accept, decline, ignore or ask for more.",
        opensWith: UserRole.INVESTOR,
      },
      {
        icon: Bell,
        title: "Watchlist and alerts",
        description: "Save startups, keep a watchlist and get an alert when something you follow changes.",
      },
      {
        icon: Kanban,
        title: "Pipeline and portfolio",
        description: "Move deals through your investment pipeline and keep your portfolio in the same place.",
      },
      {
        icon: Target,
        title: "Mandates and recommendations",
        description: "Set your investment mandates and see the startups that match them.",
      },
      {
        icon: MessageCircle,
        title: "Messages and meetings",
        description: "Once you accept a request, message the founder and schedule meetings without leaving VittamHub.",
        opensWith: UserRole.INVESTOR,
      },
    ],
    steps: [
      { title: "Create your account", description: "Choose Investor and sign up with your email. It's free." },
      { title: "Set your thesis", description: "Add the stages, industries, geographies and cheque sizes you invest in." },
      { title: "Discover and save", description: "Filter startups, save the ones you like and set alerts for the ones you're watching." },
      { title: "Respond to requests", description: "Accept the founders you want to talk to. Chat and meetings open only after you accept." },
    ],
    faq: [
      {
        question: "Is VittamHub free for investors?",
        answer: "Yes. Everything that's live today is free. Paid plans haven't launched, and every account will hear about them before anything changes.",
      },
      {
        question: "Can founders flood my inbox?",
        answer:
          "No. Founders can only reach you through connect requests, and each founder has a monthly allowance of them. Nobody can message you before you accept.",
      },
      {
        question: "What if I need more detail before deciding?",
        answer: "Ask the founder for more information. They're told what you asked for, and the request stays open until you accept, decline or ignore it.",
      },
      {
        question: "How are investors verified?",
        answer:
          "Automatically, from the details and documents you add. Founders see your verification status, which helps protect them from fake investors.",
      },
    ],
  },
  // Founders can't see mentors, incubators or universities yet, so the pages below say
  // what happens until then. Reword each one when its role joins FOUNDER_VISIBLE_ROLES.
  {
    id: "mentors",
    photo: "mentorsHero",
    label: "Mentors",
    singular: "a mentor",
    eyebrow: "For mentors",
    icon: GraduationCap,
    cardTitle: "Share what you've learned",
    cardBlurb: "List your expertise, choose the sessions you offer, and accept the founder requests that fit.",
    heroTitle: "Help founders skip the mistakes you've already made.",
    heroIntro:
      "Create a mentor profile with your expertise, industries and the sessions you offer. When a founder needs what you know, the VittamHub team introduces you, and you choose who to meet.",
    metaDescription: "Create a mentor profile and say what you can help with. The VittamHub team introduces you to founders who need it, and you choose who to meet.",
    registerRole: "mentor",
    role: UserRole.MENTOR,
    earlyAccess: "mentor",
    ctaLabel: "Create your mentor profile",
    capabilities: [
      {
        icon: UserCircle,
        title: "Mentor profile",
        description: "Your headline, expertise, industries, experience and languages in one place, so the VittamHub team can match you with the right founders.",
      },
      {
        icon: CalendarClock,
        title: "Session requests",
        description: "Founders tell you what they want to discuss and which times suit them. Accept or decline each request.",
        opensWith: UserRole.MENTOR,
      },
      {
        icon: ClipboardList,
        title: "Your session types",
        description: "Offer the formats that suit you: one-on-one sessions, group sessions, workshops or advisory roles.",
      },
      {
        icon: MessageSquare,
        title: "Community",
        description: "Share what you know, answer founders' questions and run polls and events in the community feed.",
      },
    ],
    steps: [
      { title: "Create your account", description: "Choose Mentor and sign up with your email. It's free." },
      { title: "Build your profile", description: "Add your expertise, industries, languages and the session types you offer." },
      { title: "Get introduced", description: "The VittamHub team gets in touch when a founder needs your expertise." },
      { title: "Choose who you meet", description: "Say yes to the founders who fit your time and expertise, and no to the rest." },
    ],
    faq: [
      {
        question: "Who will I be introduced to?",
        answer: "Founders on VittamHub who have asked the team for help with something you know. Session requests sent by founders themselves open soon.",
      },
      {
        question: "Can I say no to a founder?",
        answer: "Yes. You decide which founders you meet.",
      },
      {
        question: "Is it free to be a mentor?",
        answer: "Yes. Creating a mentor profile and being introduced to founders is free.",
      },
    ],
  },
  {
    id: "incubators",
    photo: "incubatorsHero",
    label: "Incubators",
    singular: "an incubator",
    eyebrow: "For incubators and accelerators",
    icon: Building2,
    cardTitle: "Fill your next cohort",
    cardBlurb: "List your programmes, eligibility and application windows where founders are already looking.",
    heroTitle: "Put your programmes in front of the right founders.",
    heroIntro:
      "Create a profile for your incubator or accelerator and list each programme with its eligibility, duration and application window. Founders will see them, with a link to your application form, when the incubator directory opens to them.",
    metaDescription: "List your incubation and acceleration programmes, eligibility and application windows, ready for founders when the directory opens to them.",
    registerRole: "incubator",
    role: UserRole.INCUBATOR,
    earlyAccess: "incubator",
    ctaLabel: "Create your programme profile",
    capabilities: [
      {
        icon: Building2,
        title: "Organisation profile",
        description: "Your focus industries, portfolio companies and mentor network, with a verification status worked out automatically.",
      },
      {
        icon: ClipboardList,
        title: "Programmes",
        description: "List each programme with a description, duration, eligibility, application dates and a link to apply.",
      },
      {
        icon: Compass,
        title: "Directory listing",
        description: "Appear in the incubator directory founders browse when they look for support at their stage.",
        opensWith: UserRole.INCUBATOR,
      },
      {
        icon: Network,
        title: "Mentors and universities",
        description: "Browse mentors and university startup cells to grow your network.",
      },
      {
        icon: MessageSquare,
        title: "Community",
        description: "Announce intakes, demo days and events in the community feed.",
      },
    ],
    steps: [
      { title: "Create your account", description: "Choose Incubator / Accelerator and sign up with your email. It's free." },
      { title: "Build your profile", description: "Add your focus industries, portfolio and mentor network." },
      { title: "Add your programmes", description: "Eligibility, duration, application dates and your application link." },
      { title: "Get found", description: "Mentors and universities can find you in the directory now. Founders will once it opens to them, and apply through your link." },
    ],
    faq: [
      {
        question: "Do founders apply through VittamHub?",
        answer: "Not yet. Each programme links to your own application form, so you keep your current process.",
      },
      {
        question: "Can accelerators join too?",
        answer: "Yes. Choose incubator or accelerator when you set up your profile.",
      },
      {
        question: "Is it free?",
        answer: "Yes. Creating a profile and listing programmes is free.",
      },
    ],
  },
  {
    id: "universities",
    photo: "universitiesHero",
    label: "Universities",
    singular: "a university",
    eyebrow: "For universities",
    icon: School,
    cardTitle: "Open doors for student founders",
    cardBlurb: "Showcase your startup cell and programmes, and connect your campus to the wider ecosystem.",
    heroTitle: "Give your student founders a bigger stage.",
    heroIntro:
      "Create a profile for your institution and its startup or incubation cell, and show the departments and programmes you offer. Student founders will see it when the university directory opens to them.",
    metaDescription: "Showcase your university's startup cell, departments and programmes, and connect student founders to the ecosystem.",
    registerRole: "university",
    role: UserRole.UNIVERSITY,
    earlyAccess: "university",
    ctaLabel: "Create your institution profile",
    capabilities: [
      {
        icon: School,
        title: "Institution profile",
        description: "Your institution, affiliation, incubation cell, departments and programmes in one profile.",
      },
      {
        icon: Compass,
        title: "Directory listing",
        description: "Appear in the university directory founders browse.",
        opensWith: UserRole.UNIVERSITY,
      },
      {
        icon: Network,
        title: "Mentors and incubators",
        description: "Browse mentors and incubation programmes to partner with.",
      },
      {
        icon: MessageSquare,
        title: "Community",
        description: "Share events, competitions and announcements in the community feed.",
      },
    ],
    steps: [
      { title: "Create your account", description: "Choose University / Institution and sign up with your email. It's free." },
      { title: "Build your profile", description: "Add your startup cell, departments and the programmes you offer." },
      { title: "Get listed", description: "Mentors and incubators can find you in the university directory now. Founders will once it opens to them." },
      { title: "Bring your founders", description: "Student founders sign up as founders and build their own startup profiles." },
    ],
    faq: [
      {
        question: "Can our students join?",
        answer: "Yes. Student founders sign up as founders and build their own startup profile.",
      },
      {
        question: "Is it free?",
        answer: "Yes. Creating an institution profile is free.",
      },
    ],
  },
];

export function findAudience(id: string): Audience | undefined {
  return AUDIENCES.find((audience) => audience.id === id);
}
