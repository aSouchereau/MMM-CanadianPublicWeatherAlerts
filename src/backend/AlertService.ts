import { SubscriptionData } from "../types/Subscribe";
import {ClientQuerySubscriptions} from "./ClientQuerySubscriptions";
import {TypedSocket} from "../shared/TypedSocket";
import {HelperNotifications, ModuleNotifications} from "../types/Notifications";

export class AlertService {
    private notificationSocket: TypedSocket<HelperNotifications, ModuleNotifications>;
    private subscriptions: ClientQuerySubscriptions = new ClientQuerySubscriptions();
    private readonly usePollingFallback: boolean = true;
    private pollClock: string | number | NodeJS.Timeout | undefined;
    private pollInterval: number = 240000; // 4 minutes

    public constructor(notificationsSocket: TypedSocket<HelperNotifications, ModuleNotifications>) {
        this.notificationSocket = notificationsSocket;

        // Notification handlers
        notificationsSocket.on("SUBSCRIBE", (payload: SubscriptionData) => this.subscriptions.subscribe(payload));
        notificationsSocket.on("UNSUBSCRIBE", (payload: { id: string })=> this.subscriptions.unsubscribeAllBySubscriber(payload.id));

        this.initPolling(true);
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


    private updateAll() {

    }



    private deliverAlerts() {
        this.notificationSocket.send()
    }

}