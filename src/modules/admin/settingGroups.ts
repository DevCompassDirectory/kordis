// Which setting stands in which group of T9, with its unit (ARCHITECTUUR 3.55). The names come from the
// texts, never from the description column of app_settings. A test keeps this list equal to the table.
export type SettingUnit = "days" | "months" | "switch";
export type SettingGroup = "pilot" | "terms" | "links" | "reminders" | "retention";

export const settingGroups: Array<{ group: SettingGroup; keys: Array<{ key: string; unit: SettingUnit }> }> = [
  // For the pilot only: off before the first paying customer (ARCHITECTUUR 3.141, ACTIES-PASCAL).
  {
    group: "pilot",
    keys: [{ key: "project_delete_enabled", unit: "switch" }],
  },
  {
    group: "terms",
    keys: [
      { key: "booking_response_days", unit: "days" },
      { key: "inquiry_feedback_days", unit: "days" },
      { key: "fast_route_max_gap_months", unit: "months" },
      { key: "account_deletion_grace_days", unit: "days" },
    ],
  },
  {
    group: "links",
    keys: [
      { key: "link_days_booking", unit: "days" },
      { key: "link_days_signature", unit: "days" },
      { key: "link_days_intro", unit: "days" },
      { key: "link_days_invite", unit: "days" },
      { key: "link_days_newsletter", unit: "days" },
    ],
  },
  {
    group: "reminders",
    keys: [
      { key: "reminder_after_days", unit: "days" },
      { key: "reminder_before_expiry_days", unit: "days" },
    ],
  },
  {
    group: "retention",
    keys: [
      { key: "retention_days_contact", unit: "days" },
      { key: "retention_days_page_views", unit: "days" },
      { key: "retention_days_invites", unit: "days" },
      { key: "retention_days_client_errors", unit: "days" },
      { key: "retention_days_mail_log", unit: "days" },
      { key: "retention_days_newsletter_unsubscribed", unit: "days" },
      { key: "retention_days_newsletter_unconfirmed", unit: "days" },
    ],
  },
];
