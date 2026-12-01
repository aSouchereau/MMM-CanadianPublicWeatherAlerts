import {DataSources} from "./DataSource";

export interface Subscription extends SubscriptionData {
    id: string,
    expiry: number,
    unsubscribed: boolean
}

export interface SubscriptionData {
    source: DataSources,
    subscriber: string,
    topics: Topic[],
    query: string,
    lang: "en" | "fr"
}

export type Topic = "all" | "weather" | "highway" | "costal-flooding";