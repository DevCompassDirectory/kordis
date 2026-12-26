import { Modal, type ModalProps } from "./Modal";

export type SidePanelProps = Omit<ModalProps, "placement">;

/**
 * A panel from the right, full height, for something longer than a modal holds, such as Persoon inhuren
 * or a shift (KORDIS-DESIGN 11.5). The page behind is dimmed and cannot be used; Escape and the close
 * button close it, and the focus goes back to what opened it, as in a Modal. On a phone it is full width.
 */
export function SidePanel(props: SidePanelProps) {
  return <Modal {...props} placement="side" />;
}
