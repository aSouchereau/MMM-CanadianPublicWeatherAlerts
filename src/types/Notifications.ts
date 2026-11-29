import {SubscriptionData} from "./Subscribe";

export interface ModuleNotifications {
    SUBSCRIBE: SubscriptionData;
    UNSUBSCRIBE: { id: string };
}

export interface HelperNotifications {
    TOPIC_UPDATE: { topic: string; items: string[] }; // targeted: sendTo(id, ...)
    ANNOUNCEMENT: { message: string };                // broadcast: send(...)
}