import {DataSources} from "./DataSource";

export interface Config {
    lang: 'en' | 'fr',
    regions: Region[],
    animationSpeed: number,
    displayInterval: number,
    showNoAlertsMsg: boolean,
    useSeverityColors: boolean,
    debug: false,
    dataSource: DataSources
}

export interface Region {
    code: string,
    source?: DataSources | null,
    lang?: 'en' | 'fr',
}