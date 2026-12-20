// The registration number per country of establishment (C3 3, DATABASE 3.2, ARCHITECTUUR 3.39). Shared by
// the form in the browser and by register-account, so both ask and accept the same thing. No zod here,
// so the browser does not load it twice.

export const countries = ["NL", "BE", "DE", "other"] as const;
export type Country = (typeof countries)[number];

/** The code in organizations.country_code. A country outside the three is ZZ, "another country". */
export const countryCode: Record<Country, string> = { NL: "NL", BE: "BE", DE: "DE", other: "ZZ" };

export type NumberName = "registrationNumber" | "tradeRegisterNumber" | "vatNumber";

export interface NumberField {
  name: NumberName;
  /** The key of the label in TEKSTEN-APP-M0, and of the hint when there is one. */
  label: string;
  hint?: string;
  required: boolean;
}

/** Which numbers the form asks for this country. The country decides; that is the check of step 0.5. */
export function numberFields(country: Country): NumberField[] {
  switch (country) {
    case "NL":
      return [{ name: "registrationNumber", label: "auth.register.number.kvk", required: true }];
    case "BE":
      return [{ name: "registrationNumber", label: "auth.register.number.kbo", required: true }];
    case "DE":
      return [
        { name: "registrationNumber", label: "auth.register.number.ust", hint: "auth.register.number.ust.hint", required: true },
        { name: "tradeRegisterNumber", label: "auth.register.number.tradeRegister", hint: "auth.register.number.tradeRegister.hint", required: false },
      ];
    case "other":
      return [
        { name: "registrationNumber", label: "auth.register.number.other", required: true },
        { name: "vatNumber", label: "auth.register.number.vat", required: false },
      ];
  }
}

/** Without spaces and dots, in capitals: "0123.456.789" and "de 123 456 789" are fine to type. */
export function cleanNumber(value: string | undefined): string {
  return (value ?? "").replace(/[\s.]/g, "").toUpperCase();
}

export type NumberProblem = "required" | "kvk" | "kbo" | "tooLong";

export type CheckedRegistration =
  | {
      ok: true;
      countryCode: string;
      kind: "kvk" | "kbo" | "ust_id" | "tax_number" | "other";
      number: string;
      tradeRegisterNumber: string | null;
      vatNumber: string | null;
    }
  | { ok: false; field: NumberName; problem: NumberProblem };

/** Checks the numbers for the country and says which kind it is, as organizations stores it. */
export function checkRegistration(country: Country, values: Partial<Record<NumberName, string>>): CheckedRegistration {
  const number = cleanNumber(values.registrationNumber);
  const trade = cleanNumber(values.tradeRegisterNumber);
  const vat = cleanNumber(values.vatNumber);
  if (!number) return { ok: false, field: "registrationNumber", problem: "required" };
  for (const [field, value] of [["registrationNumber", number], ["tradeRegisterNumber", trade], ["vatNumber", vat]] as const) {
    if (value.length > 40) return { ok: false, field, problem: "tooLong" };
  }
  const base = { ok: true as const, countryCode: countryCode[country], tradeRegisterNumber: null, vatNumber: null };
  switch (country) {
    case "NL":
      return /^\d{8}$/.test(number) ? { ...base, kind: "kvk", number } : { ok: false, field: "registrationNumber", problem: "kvk" };
    case "BE": {
      const digits = number.replace(/^BE/, "");
      return /^\d{10}$/.test(digits) ? { ...base, kind: "kbo", number: digits } : { ok: false, field: "registrationNumber", problem: "kbo" };
    }
    case "DE":
      // DE and nine digits is the USt-IdNr; anything else someone types here is the Steuernummer.
      return { ...base, kind: /^DE\d{9}$/.test(number) ? "ust_id" : "tax_number", number, tradeRegisterNumber: trade || null };
    case "other":
      return { ...base, kind: "other", number, vatNumber: vat || null };
  }
}
