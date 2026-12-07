import https from "node:https";
import xml2js from "xml2js";
import {SubscriptionData} from "../../types/Subscribe";
import {DataSource} from "../../types/DataSource";
import {RawAlert} from "../../types/Notifications";

export class BattleboardATOM implements DataSource {
    private readonly API_BASE_URL: string = "weather.gc.ca";
    private readonly REQUEST_TIMEOUT: number = 15000;

    public async update(queries: SubscriptionData[]): Promise<RawAlert[]> {
        const urls = this.generatePaths(queries);
        const results = await Promise.all(urls.map((url) => this.getData(url)));
        return results.flat();
    }


    private generatePaths(queries: SubscriptionData[]) {
        const urls = [];

        for (const query of queries) {
            let lang;
            if (query.lang == "en") lang = "e";
            if (query.lang == "fr") lang = "f";
            urls.push(`/rss/battleboard/${query.query}_${lang ?? "e"}.xml`);
        }

        return urls;
    }


    private getData(url: string) {
        const options: https.RequestOptions = {
            hostname: this.API_BASE_URL,
            path: url,
            method: "GET",
            headers: {
                "User-Agent": "aSouchereau/MMM-CanadianPublicWeatherAlerts"
            }
        };

        return new Promise((resolve: (value: RawAlert) => void, reject) => {
            const req = https.get(options, (response) => {
                if (response.statusCode !== 200) {
                    // Drain data to allow socket reuse
                    response.resume();
                    reject(new Error(`Could not get alert data from ${url} - Error ${response.statusCode}`));
                    return;
                }

                let data = "";
                response.setEncoding("utf8");
                response.on("data", (chunk) => { data += chunk; });
                response.on("end", async () => { resolve(await this.parseData(data)); });
                response.on("error", (err) => {
                    reject(new Error(`Failed reading response from ${url} - ${err.message}`));
                });
            });

            req.on("error", (err) => {
                reject(new Error(`Failed making https request to ${url} - ${err.message}`));
            });

            req.setTimeout(this.REQUEST_TIMEOUT, () => {
                req.destroy(new Error("Request timed out"));
            });
        });
    }


    private async parseData(data: string) {
        let result;
        try {
            result = await xml2js.parseStringPromise(data);
        } catch (err) {
            throw new Error(`Error parsing XML data: ${err instanceof Error ? err.message : err}`, { cause: err });
        }

        return result?.feed?.entry ?? [];
    }
}