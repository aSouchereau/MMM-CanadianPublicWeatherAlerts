import {SubscriptionData} from "./Subscribe";

export interface ModuleNotifications {
    SUBSCRIBE: SubscriptionData;
    UNSUBSCRIBE: { id: string };
}

export interface HelperNotifications {
    ALERT_UPDATE: { items: RawAlert }; // targeted: send(id, ...)
    ANNOUNCEMENT: { message: string }; // broadcast(...)
}

// Raw Environment Canada alert entry, as parsed from the data source.
export interface RawAlert {
    [key: string]: unknown;
}