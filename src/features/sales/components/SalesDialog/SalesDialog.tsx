import type { ModalProps } from '@/components/common/Modal';
import { Modal } from '@/components/common/Modal';

export function SalesDialog(props: ModalProps) {
  return <Modal {...props} overlayTestId="sales-dialog-overlay" />;
}
