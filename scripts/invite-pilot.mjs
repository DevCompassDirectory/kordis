// Invite a pilot company (D1, ARCHITECTUUR 3.41). Calls invite-pilot on the project, which only answers
// a call with the key with all rights. That key is never in the repo or in a file: the script asks for
// it, without showing it, unless SUPABASE_SECRET_KEY is set for this one command.
//
//   node scripts/invite-pilot.mjs naam@bedrijf.nl
//
// The address of the project comes from VITE_SUPABASE_URL, or from .env.local. The script prints the
// link of the invitation: while no mail goes out (no domain yet), you send that link yourself.
import { readFileSync } from "node:fs";
import { createInterface } from "node:readline";

const email = process.argv[2];
if (!email || !email.includes("@")) {
  console.error("Gebruik: node scripts/invite-pilot.mjs naam@bedrijf.nl");
  process.exit(1);
}

function fromEnvFile(name) {
  try {
    const line = readFileSync(".env.local", "utf8").split("\n").find((l) => l.startsWith(`${name}=`));
    return line ? line.slice(name.length + 1).trim() : undefined;
  } catch {
    return undefined;
  }
}

const url = process.env.VITE_SUPABASE_URL ?? fromEnvFile("VITE_SUPABASE_URL");
if (!url) {
  console.error("Zet VITE_SUPABASE_URL, of zet hem in .env.local.");
  process.exit(1);
}

/** Asks for the key without echoing what is typed. */
function askHidden(question) {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl._writeToOutput = (text) => {
      if (text.includes(question)) process.stdout.write(text);
    };
    rl.question(question, (answer) => {
      rl.close();
      process.stdout.write("\n");
      resolve(answer.trim());
    });
  });
}

const key = process.env.SUPABASE_SECRET_KEY || (await askHidden("De secret key van Supabase (Project Settings, API Keys): "));
if (!key) {
  console.error("Zonder sleutel kan het niet.");
  process.exit(1);
}

const response = await fetch(`${url}/functions/v1/invite-pilot`, {
  method: "POST",
  headers: { "Content-Type": "application/json", apikey: key, Authorization: `Bearer ${key}` },
  body: JSON.stringify({ email }),
});
const body = await response.json().catch(() => ({}));
if (!body.ok) {
  console.error(`Niet gelukt: ${body.error?.code ?? response.status}`);
  process.exit(1);
}
console.log(`Uitnodiging voor ${email}, geldig tot ${new Date(body.data.expiresAt).toLocaleString("nl-NL")}.`);
console.log(body.data.mailSent ? "De mail is verstuurd." : "Er is geen mail verstuurd. Stuur deze link zelf:");
console.log(body.data.link);
