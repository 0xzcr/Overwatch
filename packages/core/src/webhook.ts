/** The fields a webhook alert carries; AlertInput in apps/bot has these and more. */
export interface WebhookAlert {
  id: number;
  slug: string;
  name: string;
  type: string;
  severity: string;
  title: string;
  explanation: string;
  labels: string[];
  txSignature: string | null;
  slot: number | null;
  network: string;
  detectedAt: string;
}

/**
 * The JSON body of every webhook, versioned. Real alerts (apps/bot) and the test button
 * (apps/web) both build it here, so a receiver tested with the button parses real alerts too.
 */
export function webhookPayload(a: WebhookAlert) {
  return {
    version: "2026-10-11",
    event: {
      id: a.id,
      protocol: a.slug,
      protocol_name: a.name,
      type: a.type,
      severity: a.severity,
      title: a.title,
      explanation: a.explanation,
      labels: a.labels,
      tx_signature: a.txSignature,
      slot: a.slot,
      network: a.network,
      detected_at: a.detectedAt,
    },
  };
}
