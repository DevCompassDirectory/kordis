// What other modules may use of crew (ARCHITECTUUR 3.1, 3.107). Netwerk (E10) shows the crew suppliers as rows
// with the word of the agreement, never a price; the page J10 itself is a route (routes.ts).
export { agreementWordText, type AgreementWord, crewKeys, fetchSupplierOverview, type SupplierRow } from "./crewAgreements";
// The pages of Crew leveren (J11 to J14) are routes (routes.ts); no other module uses their parts. Inhuur (J2) reads
// the company's view of a request itself (crew_request_names), so projects never imports crew.
