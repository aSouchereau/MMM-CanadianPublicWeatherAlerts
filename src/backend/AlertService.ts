import { SubscriptionData } from "../types/Subscribe";
import {ClientQuerySubscriptions} from "./ClientQuerySubscriptions";
import {TypedSocket} from "../shared/TypedSocket";
import {HelperNotifications, ModuleNotifications} from "../types/Notifications";
import {DataSource} from "../types/DataSource";
import {BattleboardATOM} from "./data/BattleboardATOM";
import {ModuleLog} from "../shared/ModuleLog";
import {setLanguage} from "../shared/Translations";

export class AlertService {
    private notificationSocket: TypedSocket<HelperNotifications, ModuleNotifications>;
    private subscriptions: ClientQuerySubscriptions = new ClientQuerySubscriptions();
    private readonly usePollingFallback: boolean = true;
    private pollClock: string | number | NodeJS.Timeout | undefined;
    private pollInterval: number = 240000; // 4 minutes
    private dataSource: DataSource;
    private updateScheduled: boolean = false;

    public constructor(notificationsSocket: TypedSocket<HelperNotifications, ModuleNotifications>) {
        this.notificationSocket = notificationsSocket;
        this.dataSource = new BattleboardATOM();
        setLanguage(config.language);

        // Notification handlers
        notificationsSocket.on("SUBSCRIBE", (payload: SubscriptionData) => {
            this.subscriptions.subscribe(payload);
            this.scheduleUpdate();
        });
        notificationsSocket.on("UNSUBSCRIBE", (payload: { id: string })=> this.subscriptions.unsubscribeAllBySubscriber(payload.id));

        this.initPolling(true);

        notificationsSocket.broadcast("ANNOUNCEMENT", { message: "Started"});
    }

    /**
     *  Set the polling clock to update all subscribed alerts. Works only if "this.usePollingFallback" is true
     *
     * @param state boolean: true enables/resets clock, false disables it
     */
    private initPolling(state: boolean) {
        if (this.pollClock) clearInterval(this.pollClock);
        if (this.usePollingFallback && state) {
            this.pollClock = setInterval(() => {
                this.updateAll();
            }, this.pollInterval);
        }
    }


    private scheduleUpdate() {
        // Delay briefly so several subscriptions sent together only trigger one update.
        if (this.updateScheduled) return;
        this.updateScheduled = true;
        setTimeout(() => {
            this.updateScheduled = false;
            this.updateAll();
        }, 100);
    }


    private updateAll() {
        const activeSubscriptions = [...this.subscriptions.getActiveSubscriptions().values()];
        const queries: SubscriptionData[] = activeSubscriptions.map((subscription) => ({
            source: subscription.source,
            subscriber: subscription.subscriber,
            topics: subscription.topics,
            query: subscription.query,
            lang: subscription.lang
        }));
        const subscribers = [...new Set(activeSubscriptions.map((subscription) => subscription.subscriber))];

        this.dataSource.update(queries)
            .then((alerts) => {
                alerts.forEach((alert) => this.deliverAlerts(alert, subscribers));
            })
            .catch((error) => {
                ModuleLog.raw('error', `Failed to update alerts: ${error instanceof Error ? error.message : error}`);
            });
    }



    private deliverAlerts(alert: any, subscribers: string[]) {
        const targets = typeof alert?.subscriber === "string" ? [alert.subscriber] : subscribers;
        targets.forEach((subscriber) => {
            this.notificationSocket.send(subscriber, "ALERT_UPDATE", { items: alert });
        });
    }

}