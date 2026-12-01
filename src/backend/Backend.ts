import 'source-map-support/register.js';
import NodeHelper from 'node_helper';
import {TypedSocket} from "../shared/TypedSocket";
import {AlertService} from "./AlertService";


module.exports = NodeHelper.create({
    start() {
        this.notificationSocket = new TypedSocket((n, p) => this.sendSocketNotification(n, p));
        this.service = new AlertService(this.notificationSocket);
    },

    socketNotificationReceived(notification, payload) {
        this.notificationSocket.handle(notification, payload);
    }
});