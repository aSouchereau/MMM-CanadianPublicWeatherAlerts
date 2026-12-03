import crypto from "node:crypto";
import {Subscription, SubscriptionData, Topic} from "../types/Subscribe";
import {DataSources} from "../types/DataSource";
import {ModuleLog} from "../shared/ModuleLog";

export class ClientQuerySubscriptions {
    private subscriptions: Map<string, Subscription> = new Map<string, Subscription>();

    public subscribe(request: SubscriptionData) {
        const subId = this.computeSubscriptionId(request.subscriber, request.source, request.topics, request.query);
        const timestamp = new Date();
        this.subscriptions.set(subId, {
            id: subId,
            subscriber: request.subscriber,
            source: request.source,
            topics: request.topics,
            query: request.query,
            lang: request.lang,
            expiry: timestamp.setHours(timestamp.getHours() + 2),
            unsubscribed: false
        });

        ModuleLog.info('server.subscription.received', `de/from ${request.subscriber} to/à ${request.query}`);
        ModuleLog.raw('debug', request);
    }


    public unsubscribeAllBySubscriber(subscriber: string) {
        for (const sub of this.subscriptions.values()) {
            if (sub.subscriber == subscriber) {
                sub.unsubscribed = true;
                sub.expiry = Date.now();
            }
        }
    }


    public getActiveSubscriptions() {
        const activeSubscriptions = new Map<string, Subscription>();
        for (const [key, sub] of this.subscriptions) {
            if (sub.unsubscribed || (sub.expiry < Date.now())) continue;
            activeSubscriptions.set(key, sub);
        }

        return activeSubscriptions;
    }


    private computeSubscriptionId(subscriber: string, source: DataSources, topics: Topic[], query: string) {
        const raw = JSON.stringify([
            subscriber,
            source,
            topics,
            query
        ]);

        return crypto.createHash('sha256').update(raw).digest('hex');
    }
}