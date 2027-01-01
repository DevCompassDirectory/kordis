// The form of a project (E3, E5): three fields required, the rest optional: the address and the contact op locatie
// (ARCHITECTUUR 3.98), and for owner and planner the budget for hiring (O.45). The last day may not lie before the first. Phone and e-mail as the database checks them.
import { z } from "zod";
import { workCountries } from "./projects";

export const projectSchema = z
  .object({
    name: z.string().trim().min(1, "required"),
    startsOn: z.string().min(1, "required"),
    endsOn: z.string().min(1, "required"),
    locationName: z.string(),
    city: z.string(),
    countryCode: z.enum(workCountries),
    reference: z.string(),
    clientName: z.string(),
    leads: z.array(z.string()),
    contactName: z.string().trim().max(100),
    contactPhone: z
      .string()
      .trim()
      .refine((v) => v === "" || /^\+?[0-9 ()-]{6,20}$/.test(v), "phone"),
    contactEmail: z
      .string()
      .trim()
      .refine(
        (v) =>
          v === "" || (v.length <= 254 && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)),
        "email",
      ),
    parking: z.string().trim().max(200, "long"),
    address: z.string(),
    budgetCents: z.number().int().min(0).max(10_000_000_000).nullable(),
    confirmed: z.boolean(),
  })
  .superRefine((value, ctx) => {
    if (value.startsOn && value.endsOn && value.endsOn < value.startsOn) {
      ctx.addIssue({ code: "custom", path: ["endsOn"], message: "period" });
    }
  });

export const emptyProject = () => ({
  name: "",
  startsOn: "",
  endsOn: "",
  locationName: "",
  city: "",
  countryCode: "NL" as const,
  reference: "",
  clientName: "",
  leads: [] as string[],
  contactName: "",
  contactPhone: "",
  contactEmail: "",
  parking: "",
  address: "",
  budgetCents: null as number | null,
  confirmed: false,
});
