import { subscribeEntities, Connection, HassEntities } from "home-assistant-js-websocket";

export type EntitySubscriptionCallback = (entities: HassEntities) => void;
export type UnsubscribeFunction = () => void;

export function subscribeToEntities(
  connection: Connection,
  callback: EntitySubscriptionCallback
): UnsubscribeFunction {
  return subscribeEntities(connection, callback);
}
