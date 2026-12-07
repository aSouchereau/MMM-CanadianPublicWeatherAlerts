import {SubscriptionData} from "./Subscribe";
import {RawAlert} from "./Notifications";

export enum DataSources {
    BATTLEBOARD = "battleboard_atom_rss",
    GEOMET_OGC = "msc_geomet_ogc_api"
}

export interface DataSource {
    update(queries: SubscriptionData[]): Promise<RawAlert[]>;
}