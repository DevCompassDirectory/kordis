// The check of V.9 on the project (ARCHITECTUUR 3.8 and 3.23): eleven calls to submit-contact from
// one address within the hour, the two forms mixed. Ten go through, the eleventh gets rate_limited. Every call fills the
// field a person does not see, so nothing is written and no mail is sent.
//
//   VITE_SUPABASE_URL=https://<ref>.supabase.co node scripts/test-submit-contact.mjs
//
// Afterwards this address can not sign up for the rest of the hour.
const url = process.env.VITE_SUPABASE_URL;
if (!url) {
  console.error("Set VITE_SUPABASE_URL to the address of the project.");
  process.exit(1);
}

const run = Date.now();
const results = [];
for (let i = 1; i <= 11; i += 1) {
  const response = await fetch(`${url}/functions/v1/submit-contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      topic: i % 2 ? "pilot" : "question",
      name: "Controle V.9",
      email: `controle-${run}-${i}@kordis.test`,
      kind: "worker",
      message: "controle",
      website: "controle",
    }),
  });
  const body = await response.json().catch(() => null);
  results.push({ call: i, status: response.status, code: body?.ok ? "ok" : body?.error?.code });
}
console.table(results);

const passed =
  results.slice(0, 10).every((r) => r.status === 200 && r.code === "ok") &&
  results[10].status === 429 &&
  results[10].code === "rate_limited";
console.log(passed ? "Goed: tien gaan door, de elfde wordt geweigerd." : "Fout: de begrenzing werkt niet zoals bedoeld.");
process.exit(passed ? 0 : 1);
