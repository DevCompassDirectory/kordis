// The look of a link in the text of H7, as on H4 (HireBlock).
import { cx, focusRing } from "~/core/ui";

export const linkClass = cx("self-start rounded-sm text-[14px] font-medium text-interactive hover:text-interactive-hover", focusRing);
