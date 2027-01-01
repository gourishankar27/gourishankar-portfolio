import { screens } from "./screens";

const revision = "7f91faabf2ee88b66bc85c47248d947cdbe90ffd";
export const repository =
  "https://github.com/gourishankar27/adaptive-digital-assistant";
export const source = (file: string) =>
  repository + "/blob/" + revision + "/" + file;
export const android =
  "apps/android/app/src/main/java/dev/ada/assistant/ui/FeatureDirectory.kt";
export const galleryTest =
  "apps/android/app/src/androidTest/java/dev/ada/assistant/RedesignGalleryTest.kt";
export const windows = "apps/windows/README.md";
export const guide = "docs/INTERFACE-PREVIEW.md";
export const library = "docs/CONVERSATION-LIBRARY.md";
export const groups = [
  "Android",
  "Daily",
  "Voice",
  "Knowledge",
  "Work",
  "Life",
  "Windows",
] as const;
type Group = (typeof groups)[number];
type Asset = Exclude<keyof typeof screens, "orb">;
function screen(
  group: Group,
  key: Asset,
  title: string,
  text: string,
  doc = guide,
) {
  return { group, key, title, text, doc, image: screens[key] };
}

// The first group holds the main navigation. The next five mirror FeatureDirectory.kt.
// Several entry points deliberately open the same panel in the Android client.
export const directory = [
  screen(
    "Android",
    "home",
    "Home",
    "From my home screen I can start a conversation, reopen the garden project or jump straight to voice, goals, journal or camera.",
  ),
  screen(
    "Android",
    "chat",
    "Chat",
    "I ask for a shorter plan. ADA switches to two numbered steps. The answer has its own playback and source controls.",
    library,
  ),
  screen(
    "Android",
    "explore",
    "Explore",
    "Search for a task or browse by category. The directory checks what the server offers and tells you when setup is required.",
    android,
  ),
  screen(
    "Android",
    "settings",
    "Settings",
    "Personalize the interface, review learning choices and manage the signed-in session.",
  ),
  screen(
    "Daily",
    "work",
    "Goals & projects",
    "A spring planting goal has its own revision history. Turn a chat suggestion into a task or opt into coaching. Refusing an offer leaves the goal intact.",
    "docs/COACHING.md",
  ),
  screen(
    "Daily",
    "schedules",
    "Reminders",
    "Choose a schedule and check the inbox for due reminders. The dispatcher needs server permission and owner consent. A sleeping host can delay delivery.",
    "docs/DURABLE-SCHEDULING-AND-REMINDERS.md",
  ),
  screen(
    "Daily",
    "journal",
    "Journal",
    "Pick a space and a date, then preview the Markdown file before it is written on the host. Each space has its own access switch.",
    "docs/JOURNAL.md",
  ),
  screen(
    "Daily",
    "vision",
    "Camera & images",
    "Review a single image, crop it or cover private regions before asking a question. Image analysis depends on the selected provider.",
    "docs/VISION.md",
  ),
  screen(
    "Daily",
    "modes",
    "Modes & focus",
    "Choose Home, Work, Public or Auto. Quiet hours, focus and the outreach switch control when ADA may speak first.",
    "docs/OUTREACH.md",
  ),
  screen(
    "Daily",
    "offline",
    "Offline tools",
    "Set a local timer or hold a question on the phone for up to 24 hours. Sending it later takes a separate tap.",
  ),
  screen(
    "Voice",
    "voice",
    "Voice controls",
    "Review a transcript before sending. This build shows the short Android recognizer. Continuous recording needs the optional speech files.",
  ),
  screen(
    "Voice",
    "voice",
    "Hello Ada",
    "Wake controls share the Voice panel. The optional listener needs local models and permission. Waking a locked device does not authorize sending a message.",
  ),
  screen(
    "Voice",
    "laptopDictation",
    "Laptop dictation",
    "An optional host transcribes longer audio. This isolated phone shows the recovery prompt when that host is unavailable.",
    "docs/LAPTOP-SPEECH.md",
  ),
  screen(
    "Voice",
    "laptopVoice",
    "Laptop voice",
    "The playback choice appears below the composer. A configured host can stream speech back to the phone. This capture has no audio.",
    "docs/LAPTOP-SPEECH.md",
  ),
  screen(
    "Voice",
    "personal",
    "Voice privacy",
    "Choose which check-ins, clips and speaker comparisons to keep. Here I can review a self-reported energy entry.",
    "docs/PERSONAL.md",
  ),
  screen(
    "Voice",
    "curiosity",
    "Curiosity",
    "Pick topics, frequency and how personal follow-up questions can get. Answering a question does not save a fact automatically.",
    "docs/CONVERSATIONAL-CURIOSITY.md",
  ),
  screen(
    "Knowledge",
    "memory",
    "Memory",
    "Inspect the garden measurements, a reply preference and a supplier decision. Each carries a validity period and supporting words.",
    "docs/PHASE2-RETRIEVAL.md",
  ),
  screen(
    "Knowledge",
    "proposals",
    "Memory review",
    "Select a passage and inspect a proposed memory before accepting it. A generated suggestion stays separate from an endorsed statement.",
    "docs/MEMORY-PROPOSALS-AND-REVIEW.md",
  ),
  screen(
    "Knowledge",
    "entities",
    "People & aliases",
    "Resolve a name in the chosen space. Linking two names or merging people takes an explicit decision.",
    "docs/ENTITIES-AND-ALIASES.md",
  ),
  screen(
    "Knowledge",
    "documents",
    "Documents",
    "Select a space before importing notes. An uploaded passage can supply evidence without becoming a personal fact.",
    "docs/DOCUMENT-INGESTION.md",
  ),
  screen(
    "Knowledge",
    "study",
    "Study & quizzes",
    "Build a card around one passage. Check the exact answer in the source, rate recall and schedule the next practice.",
    "docs/STUDY.md",
  ),
  screen(
    "Knowledge",
    "episodes",
    "Episodes",
    "Choose complete messages to summarize. The summary leads back to what the user and model actually said.",
    "docs/ARCHITECTURE.md",
  ),
  screen(
    "Work",
    "research",
    "Web research",
    "Review the exact query or public URL before a lookup. The research request omits chat history and personal memory.",
    "docs/SECURE-WEB-RESEARCH.md",
  ),
  screen(
    "Work",
    "station",
    "Windows actions",
    "A paired desktop can offer scoped file checks and approved app actions. The connection here is simulated.",
    "docs/WINDOWS-ACTIONS.md",
  ),
  screen(
    "Work",
    "connected",
    "Calendar & Gmail",
    "Calendar and email require separate permissions. This screen shows how to limit a calendar lookup. No real account is connected.",
    "docs/GOOGLE-CALENDAR.md",
  ),
  screen(
    "Work",
    "tools",
    "Tools",
    "Choose which read-only tools a session may request. Review each call before a calculator or saved-source lookup can run.",
    "docs/TOOLS-AND-AGENT-LOOP.md",
  ),
  screen(
    "Work",
    "selection",
    "Talk through code",
    "Pin a short excerpt for a five-minute walkthrough. The tool asks about symptoms and assumptions without executing the code.",
    "docs/STUDY.md",
  ),
  screen(
    "Work",
    "debate",
    "Challenge a decision",
    "Test a proposal against time, cost or reversibility. Select your own words to support an objection.",
    "docs/STUDY.md",
  ),
  screen(
    "Work",
    "edge",
    "Device drafts",
    "The screen explains why phone-side generation is disabled. Local model quality checks are still a constraint.",
    "docs/LOCAL-COMPARISON.md",
  ),
  screen(
    "Life",
    "bedtime",
    "Bedtime",
    "Choose a reflection, a listening pause or a simple goodnight. A journal draft is optional.",
    "docs/OBSERVATIONS.md",
  ),
  screen(
    "Life",
    "observations",
    "Health & listening",
    "Control each observation source separately. This pilot uses fictional step data. Device permissions and real sensor checks are separate.",
    "docs/OBSERVATIONS.md",
  ),
  screen(
    "Life",
    "life",
    "Life search & recaps",
    "Review past entries for a selected period, prepare for a meeting or reflect on a week. Access is scoped and opt-in.",
    "docs/LIFE.md",
  ),
  screen(
    "Life",
    "privateHistory",
    "Private history",
    "A note about where the hand trowel went belongs in its own searchable collection. You control retention for each source.",
    "docs/LIFE.md",
  ),
  screen(
    "Life",
    "reflection",
    "Reflections",
    "Review suggestions made from selected material while away. This screen shows what happens when the server disables idle work.",
    "docs/IDLE-REFLECTION-AND-DREAM-REVIEW.md",
  ),
  screen(
    "Windows",
    "winHome",
    "Desktop",
    "The native WPF client shares the phone’s authenticated server. A conversation starts in a chosen space with a separate memory switch.",
    windows,
  ),
  screen(
    "Windows",
    "winChat",
    "Sources in chat",
    "Open the citation beneath the answer. The nursery’s Friday deadline is visible beside the advice it supports.",
    windows,
  ),
  screen(
    "Windows",
    "winQuick",
    "Quick Ask",
    "Ctrl + Alt + A opens a compact chat from the Windows tray. It uses the same conversation as the full window.",
    windows,
  ),
  screen(
    "Windows",
    "winMemory",
    "Saved memories",
    "Inspect the facts, preferences and decisions that belong to the garden. Conflicting edits can be reviewed on Android.",
    windows,
  ),
  screen(
    "Windows",
    "winToday",
    "Today",
    "See goals, reminders and completed work together. Focus and outreach depend on what the server enables.",
    windows,
  ),
];

export const chapters = [
  [0, "Open ADA", "ADA greets me by name and shows my recent conversations."],
  [
    4,
    "Ask for a shorter plan",
    "ADA turns my request into two steps for the garden.",
  ],
  [8, "Browse Explore", "Explore groups 30 entries into five categories."],
  [
    11,
    "Check the project",
    "The spring planting goal shows its status and revision.",
  ],
  [
    18.75,
    "Inspect memory",
    "A measurement, a writing preference and a decision have separate records.",
  ],
  [
    24.5,
    "Study from notes",
    "A soil practice card appears inside the garden space.",
  ],
  [
    28.75,
    "Open a journal",
    "The editor shows the date and the selected space.",
  ],
  [
    34,
    "Review voice controls",
    "The short recorder explains how to check a transcript before sending.",
  ],
  [
    37.5,
    "Return to chat",
    "My garden plan and its source controls are still in the conversation.",
  ],
] as const;
