/** Rebuild the delivery period without inheriting an old preview's end date. */
export const deliveryBillingEnd = (
  start: Date,
  minHire: unknown,
  billingDate?: Date,
  recurring = false,
): Date => {
  const value = Number(minHire);
  const days = Number.isFinite(value) && value >= 1 ? Math.ceil(value) : 1;
  const end = new Date(start.getTime());
  if (!recurring) {
    end.setUTCDate(end.getUTCDate() + days - 1);
  }
  return billingDate && billingDate > end ? new Date(billingDate.getTime()) : end;
};

export const returnBillingEnd = (
  start: Date, actualReturn: Date, minHire: unknown, exempt = false,
): { end: Date; minHireApplied: boolean } => {
  const minimumEnd = deliveryBillingEnd(start, minHire, undefined, exempt);
  const minHireApplied = !exempt && minimumEnd > actualReturn;
  return { end: minHireApplied ? minimumEnd : new Date(actualReturn.getTime()), minHireApplied };
};
