import {SubscriptionData} from "./Subscribe";

export interface ModuleNotifications {
    SUBSCRIBE: SubscriptionData;
    UNSUBSCRIBE: { id: string };
}

export interface HelperNotifications {
    ALERT_UPDATE: { items: string[] }; // targeted: send(id, ...)
    ANNOUNCEMENT: { message: string };                // broadcast(...)
}