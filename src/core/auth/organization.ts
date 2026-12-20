// The data of the company you own (H2, ARCHITECTUUR 3.43). The owner saves the details himself, as the
// security of organizations allows; the country and the number go through update-registration, and the
// check at the KvK through verify-registration.
import { type FunctionResult, callFunction } from "~/core/data/callFunction";
import { getSupabase } from "~/core/data/supabase";
import type { Country } from "~shared/registration.ts";
import { accessToken } from "./session";

export interface Organization {
  id: string;
  kind: "company" | "sole_trader";
  name: string;
  tradeName: string | null;
  countryCode: string;
  registrationKind: string;
  registrationNumber: string | null;
  registrationVerifiedAt: string | null;
  tradeRegisterNumber: string | null;
  vatNumber: string | null;
  addressLine: string | null;
  postalCode: string | null;
  city: string | null;
  businessEmail: string | null;
  businessPhone: string | null;
  signerName: string | null;
  signerTitle: string | null;
}

const columns =
  "id, kind, name, trade_name, country_code, registration_kind, registration_number, registration_verified_at, trade_register_number, vat_number, address_line, postal_code, city, business_email, business_phone, signer_name, signer_title";

export async function fetchOrganization(orgId: string): Promise<Organization> {
  const client = getSupabase();
  if (!client) throw new Error("no client");
  const { data, error } = await client.from("organizations").select(columns).eq("id", orgId).single();
  if (error || !data) throw error ?? new Error("no organization");
  return {
    id: data.id,
    kind: data.kind,
    name: data.name,
    tradeName: data.trade_name,
    countryCode: data.country_code,
    registrationKind: data.registration_kind,
    registrationNumber: data.registration_number,
    registrationVerifiedAt: data.registration_verified_at,
    tradeRegisterNumber: data.trade_register_number,
    vatNumber: data.vat_number,
    addressLine: data.address_line,
    postalCode: data.postal_code,
    city: data.city,
    businessEmail: data.business_email,
    businessPhone: data.business_phone,
    signerName: data.signer_name,
    signerTitle: data.signer_title,
  };
}

export type OrgDetails = Pick<
  Organization,
  "name" | "tradeName" | "vatNumber" | "addressLine" | "postalCode" | "city" | "businessEmail" | "businessPhone" | "signerName" | "signerTitle"
>;

const blank = (value: string | null) => (value?.trim() ? value.trim() : null);

/** Opslaan (H2 4): the details hold for new documents. */
export async function saveOrganization(orgId: string, details: OrgDetails): Promise<boolean> {
  const client = getSupabase();
  if (!client) return false;
  try {
    const { data, error } = await client
      .from("organizations")
      .update({
        name: details.name.trim(),
        trade_name: blank(details.tradeName),
        vat_number: blank(details.vatNumber),
        address_line: blank(details.addressLine),
        postal_code: blank(details.postalCode),
        city: blank(details.city),
        business_email: blank(details.businessEmail)?.toLowerCase() ?? null,
        business_phone: blank(details.businessPhone),
        signer_name: blank(details.signerName),
        signer_title: blank(details.signerTitle),
      })
      .eq("id", orgId)
      .select("id");
    return !error && (data?.length ?? 0) === 1;
  } catch {
    return false;
  }
}

export interface KvkDetails {
  name: string;
  addressLine: string | null;
  postalCode: string | null;
  city: string | null;
}

export type VerifyData =
  | { state: "verified"; at: string | null; kvk: KvkDetails }
  | { state: "notFound" | "unavailable" | "daily" | "foreign" };

export async function verifyRegistration(orgId: string): Promise<FunctionResult<VerifyData>> {
  return callFunction("verify-registration", { orgId }, { accessToken: await accessToken() });
}

export interface RegistrationNumbers {
  registrationNumber: string;
  tradeRegisterNumber?: string;
  vatNumber?: string;
}

export async function updateRegistration(orgId: string, country: Country, numbers: RegistrationNumbers): Promise<FunctionResult<unknown>> {
  return callFunction("update-registration", { orgId, country, ...numbers }, { accessToken: await accessToken() });
}

/** Which of the four countries of the form a stored country code is. */
export function countryOf(code: string): Country {
  return code === "NL" || code === "BE" || code === "DE" ? code : "other";
}
