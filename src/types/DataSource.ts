import {SubscriptionData} from "./Subscribe";

export enum DataSources {
    BATTLEBOARD = "battleboard_atom_rss",
    GEOMET_OGC = "msc_geomet_ogc_api"
}

export interface DataSource {
    update(queries: SubscriptionData[]): Promise<any[]>;
}