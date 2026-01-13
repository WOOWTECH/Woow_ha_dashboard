import { callService as haCallService, Connection } from "home-assistant-js-websocket";
import type { HAError } from "@/types/ha";

export async function callService(
  connection: Connection,
  domain: string,
  service: string,
  data?: Record<string, unknown>,
  target?: { entity_id: string | string[] }
): Promise<void> {
  try {
    await haCallService(connection, domain, service, data, target);
  } catch (error) {
    throw parseServiceError(error, domain, service);
  }
}

function parseServiceError(
  error: unknown,
  domain: string,
  service: string
): HAError {
  const baseMessage = `Failed to call ${domain}.${service}`;

  if (error instanceof Error) {
    return {
      type: "service",
      message: baseMessage,
      details: error.message,
      recoverable: true,
    };
  }

  return {
    type: "service",
    message: baseMessage,
    details: String(error),
    recoverable: true,
  };
}
