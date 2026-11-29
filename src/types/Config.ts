import {DataSources} from "./DataSource";

export interface Config {
    lang: 'en' | 'fr',
    regions: [
        {
            code: string,
            source: DataSources | null
        }
    ],
    animationSpeed: number,
    displayInterval: number,
    showNoAlertsMsg: boolean,
    useSeverityColors: boolean,
    debug: false,
    dataSource: DataSources
}