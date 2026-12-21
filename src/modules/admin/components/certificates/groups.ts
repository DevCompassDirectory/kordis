// The nine groups of DOSSIER 6.2, in the order of the passport. Their names are passport.group.*.
export const certificateGroupKeys = ["safety", "height", "equipment", "transport", "power", "show", "public", "hospitality", "other"] as const;
export type CertificateGroupKey = (typeof certificateGroupKeys)[number];
