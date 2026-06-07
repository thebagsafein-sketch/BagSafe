/**
 * BagSafe — Server-side pricing engine
 *
 * All money calculations happen here, server-side.
 * The client displays what the server confirms.
 */

import type { BagItem, PriceBreakdown } from "@/types/bagsafe";

export const PROCESS_FEE = 500;       // ₹ flat
export const PER_KG_RATE = 150;       // ₹ per kg
export const EXPRESS_FEE = 300;       // ₹ add-on
export const FRAGILE_FEE = 150;       // ₹ per fragile bag
export const GST_RATE = 0.18;         // 18%

export function calculatePrice(
  bags: BagItem[],
  express: boolean,
): PriceBreakdown {
  const totalWeight = bags.reduce((sum, b) => sum + b.weight, 0);
  const fragileCount = bags.filter((b) => b.fragile).length;

  const processFee = PROCESS_FEE;
  const weightFee = totalWeight * PER_KG_RATE;
  const fragileFee = fragileCount * FRAGILE_FEE;
  const expressFee = express ? EXPRESS_FEE : 0;

  const subtotal = processFee + weightFee + fragileFee + expressFee;
  const gst = Math.round(subtotal * GST_RATE);
  const total = subtotal + gst;

  return { processFee, weightFee, fragileFee, expressFee, subtotal, gst, total };
}
