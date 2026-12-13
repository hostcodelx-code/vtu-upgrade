export {};

declare global {
  var __CUSTOMER_ALERT__: {
    show: (options: {
      title: string;
      message: string;
      type?: 'success' | 'error' | 'warning' | 'info';
    }) => void;
  } | undefined;
}