interface Envelope {
    __to: string;
    data: unknown;
}

const isEnvelope = (p: unknown): p is Envelope =>
    typeof p === "object" && p !== null && "__to" in p && "data" in p;

export class TypedSocket<Send extends object, Receive extends object> {
    private handlers: { [K in keyof Receive]?: (payload: Receive[K]) => void } = {};

    /**
     * @param transport (n, p) => this.sendSocketNotification(n, p)
     * @param identity  this client's id. Targeted notifications for any other id are ignored.
     */
    public constructor(
        private transport: (notification: string, payload?: unknown) => void,
        public identity?: string
    ) {}


    public broadcast<K extends keyof Send & string>(notification: K, payload: Send[K]): void {
        this.transport(notification, payload);
    }


    // Targeted: still goes to every client, but only `target` will handle it.
    public send<K extends keyof Send & string>(target: string, notification: K, payload: Send[K]): void {
        const envelope: Envelope = { __to: target, data: payload };
        this.transport(notification, envelope);
    }

    public on<K extends keyof Receive>(notification: K, handler: (payload: Receive[K]) => void): void {
        this.handlers[notification] = handler;
    }

    // Call from socketNotificationReceived
    public handle(notification: string, payload: unknown): void {
        if (isEnvelope(payload)) {
            if (payload.__to !== this.identity) return;
            payload = payload.data;
        }

        (this.handlers as Record<string, ((p: unknown) => void) | undefined>)[notification]?.(payload);
    }
}