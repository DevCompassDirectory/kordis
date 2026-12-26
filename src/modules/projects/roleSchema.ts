// The form of a role (E11 deel 1). The period lies within that of the project; the database checks it too.
import { z } from "zod";
import type { RoleValues } from "~/modules/projects/roles";

export function roleSchema(project: { startsOn: string; endsOn: string }) {
  return z
    .object({
      name: z.string().trim().min(1, "required"),
      headcount: z.number({ error: "required" }).int().min(1, "required"),
      startsOn: z.string().min(1, "required"),
      endsOn: z.string().min(1, "required"),
      countryCode: z.string().length(2),
      certificates: z.array(
        z.object({ typeKey: z.string(), customName: z.string().nullable() }),
      ),
    })
    .superRefine((values, ctx) => {
      if (!values.startsOn || !values.endsOn) return;
      if (
        values.endsOn < values.startsOn ||
        values.startsOn < project.startsOn ||
        values.endsOn > project.endsOn
      ) {
        ctx.addIssue({ code: "custom", path: ["endsOn"], message: "period" });
      }
    });
}

export const roleValuesFrom = (project: {
  startsOn: string;
  endsOn: string;
  countryCode: string;
}): RoleValues => ({
  name: "",
  headcount: 1,
  startsOn: project.startsOn,
  endsOn: project.endsOn,
  countryCode: project.countryCode,
  certificates: [],
});
