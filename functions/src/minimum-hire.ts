/** Inclusive minimum-hire boundary, independent of the selected billing period. */
export const minimumHireEnd = (start: Date, minimumDays: unknown): Date => {
  const value = Number(minimumDays);
  const days = Number.isFinite(value) && value >= 1 ? Math.ceil(value) : 1;
  const end = new Date(start.getTime());
  end.setUTCDate(end.getUTCDate() + days - 1);
  return end;
};

export const returnHireEnd = (item: {
  invoiceStart: Date;
  billingMode?: string;
  isBillingCarryForward?: boolean;
}, minimumDays: unknown): Date | null => {
  // Later invoice cycles and inbound transfers do not restart minimum hire.
  if (item.isBillingCarryForward || item.billingMode === 'prorate') {
    return null;
  }
  return minimumHireEnd(item.invoiceStart, minimumDays);
};
