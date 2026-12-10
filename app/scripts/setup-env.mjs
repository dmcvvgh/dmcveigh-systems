// Creates app/.env.local by asking for each value.
// Run from the app/ folder with:  npm run setup-env
// Secret values are hidden while you type and are never printed.
// This script holds no secrets itself, so it is safe to commit.
import { existsSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import readline from "node:readline";

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const envPath = path.join(appDir, ".env.local");

// Each variable: its name, what to tell the student, whether to hide the input, and a default.
const fields = [
  {
    name: "NEXT_PUBLIC_SUPABASE_URL",
    help: "Supabase Project URL (Supabase dashboard > Project Settings > API)",
    hidden: false,
    // Only the project address: Supabase adds /auth/v1 and /rest/v1 itself.
    check: (v) =>
      /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(v) ||
      "should look like https://yourproject.supabase.co with nothing after .supabase.co (no /rest/v1, no slash)",
  },
  {
    name: "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    help: "Supabase publishable key (same page, starts with sb_publishable_)",
    hidden: true,
  },
  {
    name: "GEMINI_API_KEY",
    help: "Gemini API key (aistudio.google.com > Get API key)",
    hidden: true,
  },
  {
    name: "GEMINI_MODEL",
    help: "Gemini model ID",
    hidden: false,
    defaultValue: "gemini-3.8-flash",
  },
];

if (existsSync(envPath)) {
  console.log(`${envPath} already exists, so nothing was changed.`);
  console.log("Open it in VS Code to edit it, or delete it and run this again.");
  process.exit(0);
}

const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
let muted = false;
// While muted, hide what the user types (Enter still shows a new line).
rl._writeToOutput = (text) => {
  if (!muted || text.includes("\n") || text.includes("\r")) rl.output.write(muted ? "\n" : text);
};

function ask(question, hidden) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      muted = false;
      resolve(answer.trim());
    });
    muted = hidden;
  });
}

const lines = [];
for (const field of fields) {
  console.log(`\n${field.help}`);
  const suffix = field.defaultValue ? ` [${field.defaultValue}]` : "";
  const hiddenNote = field.hidden ? " (hidden as you type)" : "";
  let value = "";
  for (;;) {
    value = (await ask(`${field.name}${suffix}${hiddenNote}: `, field.hidden)) || field.defaultValue || "";
    const problem = !value ? "can't be empty" : field.check ? field.check(value) : true;
    if (problem === true) break;
    console.log(`  That ${problem}. Try again.`);
  }
  lines.push(`${field.name}=${value}`);
}
rl.close();

writeFileSync(envPath, lines.join("\n") + "\n", { flag: "wx" });
console.log(`\nCreated ${envPath}`);
console.log("It is git-ignored, so it will not be committed. Next: npm run dev");
