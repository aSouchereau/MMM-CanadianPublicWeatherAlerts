import moment from 'moment';
import {Config} from "../types/Config";
import {DataSources} from "../types/DataSource";
import {HelperNotifications, ModuleNotifications} from "../types/Notifications";
import {SubscriptionData} from "../types/Subscribe";
import {TypedSocket} from "../shared/TypedSocket";
import * as ModuleLog from "../shared/ModuleLog";
import {setLanguage} from "../shared/Translations";


Module.register<Config>('MMM-CanadianPublicWeatherAlerts', {
    defaults: {
        lang: 'en',
        regions: [
            {
                code: "",
                source: null,
                lang: "en",
            }
        ],
        animationSpeed: 1000, // one second (ms)
        displayInterval: 5000, // Displays each alert for 5 seconds
        showNoAlertsMsg: false, // Displays "No alerts in Effect" message for each region if true
        useSeverityColors: true, // Enable/disable severity color classes

        debug: false,
        dataSource: DataSources.BATTLEBOARD
    },


    getStyles() {
        return ["MMM-CanadianPublicWeatherAlerts.css"];
    },


    start() {
        setLanguage(this.config.lang ?? config.language);
        ModuleLog.setDebugOverride(this.config.debug);

        const moduleId = this.identifier;

        this.isLoaded = false;

        this.currentAlerts = [];

        // Preserve original animation speed so we can temporarily disable it for single-alert cases
        this.baseAnimationSpeed = this.config.animationSpeed;

        moment.locale(this.config.lang);

        this.notificationSocket = new TypedSocket<ModuleNotifications, HelperNotifications>(
            (notification, payload) => this.sendSocketNotification(notification, payload),
            this.identifier
        );

        this.notificationSocket.on("ALERT_UPDATE", (payload: HelperNotifications["ALERT_UPDATE"]) => {
            ModuleLog.debug('client.update.received', { id: JSON.stringify(payload.items.id), title: JSON.stringify(payload.items.title), raw: payload.items });
        });

        this.notificationSocket.on("ANNOUNCEMENT", (payload: HelperNotifications["ANNOUNCEMENT"]) => {
            ModuleLog.raw("info", `Received announcement from server: ${payload.message}`);
        });

        this.getSubscriptions().forEach((subscription: SubscriptionData) => {
            this.notificationSocket.broadcast("SUBSCRIBE", subscription);
        });

        ModuleLog.info('started', `ID: ${moduleId}`);
    },


    // Convert the configured regions into subscriptions for the node helper.
    getSubscriptions(): SubscriptionData[] {
        return this.config.regions
            .filter((region) => Boolean(region.code))
            .map((region) => ({
                source: region.source ?? this.config.dataSource,
                subscriber: this.identifier,
                topics: ["weather"],
                lang: region.lang ?? this.config.lang,
                query: region.code
            }));
    },


    getDom() {
        const wrapper = document.createElement("div");
        const innerElem = document.createElement("div");
        if (!this.loaded) {
            innerElem.innerHTML = "";
        }
        else {
            innerElem.innerHTML = (this.AlertTitle || "") + (this.AlertRegion || "") + (this.AlertTime || "");
        }
        wrapper.appendChild(innerElem);
        return wrapper;
    },

    // Derive a severity CSS class from the alert title (Environment Canada includes YELLOW/ORANGE/RED)
    getSeverityClass(rawTitle: string) {
        const t = (rawTitle || "").trim().toUpperCase();

        // EC titles commonly start with: "YELLOW ...", "ORANGE ...", or "RED ..."
        const m = t.match(/^(YELLOW|ORANGE|RED)\b/);
        if (!m) return "";

        switch (m[1]) {
            case "RED": return "severity-red";
            case "ORANGE": return "severity-orange";
            case "YELLOW": return "severity-yellow";
            default: return "";
        }
    },


    getSeverityRank(rawTitle: string) {
        const cls = this.getSeverityClass(rawTitle);
        if (cls === "severity-red") return 3;
        if (cls === "severity-orange") return 2;
        if (cls === "severity-yellow") return 1;
        return 0;
    },


    // Sets element variables to the current alert being displayed
    displayAlerts() {
        const timePrefix = (this.config.lang === "fr" ? "Publié" : "Issued");
        const displayedAlert = this.currentAlerts[this.currentAlertID];

        if (!displayedAlert) {
            this.AlertTitle = "";
            this.AlertRegion = "";
            this.AlertTime = "";
            this.updateDom(this.config.animationSpeed);
            return;
        }

        const rawTitle = (displayedAlert.title && displayedAlert.title[0]) ? String(displayedAlert.title[0]) : "";

        // Environment Canada titles often look like:
        // "YELLOW WARNING - SNOWFALL, Toronto Ontario"
        // Reformat to: "SNOWFALL WARNING" (remove color, move WARNING/WATCH/etc after event type)
        const titleMain = rawTitle.split(", ")[0] || rawTitle;
        const regionParts = rawTitle.split(", ");
        const regionText = (regionParts.length > 1) ? regionParts.slice(1).join(", ") : "";

        let titleText = titleMain;
        const mainParts = titleMain.split(" - ");
        if (mainParts.length >= 2) {
            const left = mainParts[0].trim(); // e.g. "YELLOW WARNING" or "RED SPECIAL WEATHER STATEMENT"
            const eventType = mainParts.slice(1).join(" - ").trim(); // e.g. "SNOWFALL"

            // Remove leading color token, preserve the remaining alert type phrase (may be multi-word)
            const leftWords = left.split(/\s+/).filter(Boolean);
            const first = (leftWords[0] || "").toUpperCase();
            const isColor = first === "YELLOW" || first === "ORANGE" || first === "RED";
            const alertTypePhrase = isColor ? leftWords.slice(1).join(" ") : left;

            if (eventType && alertTypePhrase) {
                titleText = `${eventType} ${alertTypePhrase}`;
            } else if (eventType) {
                titleText = eventType;
            }
        }

        const updatedRaw = (displayedAlert.updated && displayedAlert.updated[0]) ? displayedAlert.updated[0] : null;
        const timeText = updatedRaw ? moment(updatedRaw).fromNow() : "";

        // Apply color class or include color name in title based on config
        let severityClass = this.getSeverityClass(rawTitle);
        let finalTitleText = titleText;

        if (!this.config.useSeverityColors) {
            // Include the color name in the title text instead of applying a CSS class
            const colorMatch = rawTitle.match(/^(YELLOW|ORANGE|RED)/i);
            if (colorMatch) {
                finalTitleText = `${colorMatch[0]} - ${titleText}`;
            }
            severityClass = ""; // No severity class applied
        }

        this.AlertTitle = `<div class="${this.name} alert-title bright ${severityClass}">${finalTitleText}</div>`;
        this.AlertRegion = regionText ? `<div class="${this.name} alert-region">${regionText}</div>` : "";
        this.AlertTime = timeText ? `<div class="${this.name} alert-time">${timePrefix} ${timeText}</div>` : "";

        this.updateDom(this.config.animationSpeed);
    },


    // Iterates through currentAlerts, used instead of for loop to control speed
    startDisplayTimer() {
        this.currentAlertID = 0;
        clearInterval(this.timer);

        // Display immediately so we don't wait for the first interval tick
        this.isLoaded = true;
        this.displayAlerts();

        this.timer = setInterval(() => {
            if (!this.currentAlerts || this.currentAlerts.length === 0) return;
            this.currentAlertID = (this.currentAlertID + 1) % this.currentAlerts.length;
            if (this.config.debug) {
                const e = this.currentAlerts[this.currentAlertID];
                const t = (e && e.title && e.title[0]) ? String(e.title[0]) : "";
                ModuleLog.raw('debug', `Rotating to alert ${this.currentAlertID + 1}/${this.currentAlerts.length}: ${t}`);
            }
            this.displayAlerts();
        }, this.config.displayInterval + this.config.animationSpeed);
    },


    socketNotificationReceived(notification, payload) {
        this.notificationSocket.handle(notification, payload);
    }
});