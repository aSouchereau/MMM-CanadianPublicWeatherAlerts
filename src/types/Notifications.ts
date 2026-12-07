import {SubscriptionData} from "./Subscribe";

export interface ModuleNotifications {
    SUBSCRIBE: SubscriptionData;
    UNSUBSCRIBE: { id: string };
}

export interface HelperNotifications {
    ALERT_UPDATE: { items: RawAlert }; // targeted: send(id, ...)
    ANNOUNCEMENT: { message: string }; // broadcast(...)
}

export type RawAlert = Record<string, unknown>;