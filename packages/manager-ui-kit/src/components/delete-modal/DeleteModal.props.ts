import React from 'react';

export type DeleteModalProps = {
  serviceTypeName?: string;
  /** Custom description, replaces the default one when provided */
  description?: string;
  isLoading?: boolean;
  onConfirmDelete: () => void;
  onClose?: () => void;
  error?: string;
  children?: React.ReactNode;
  open?: boolean;
  onOpenChange?: () => void;
};
