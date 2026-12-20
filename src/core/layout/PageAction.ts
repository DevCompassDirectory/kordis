/** A handling of a page, as data: the shell decides where it stands (COMPONENTS 5.2). */
export interface PageAction {
  label: string;
  onClick?: () => void;
  href?: string;
  loading?: boolean;
  disabled?: boolean;
  /** Stands as text with the button, never in a tooltip. */
  disabledReason?: string;
}
