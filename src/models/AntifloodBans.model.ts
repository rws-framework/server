import { RWSCollection, RWSModel, TrackType, IdType } from "@rws-framework/db";
import { IAntifloodBansModelInterface, IRequestData } from "../types/antiflood.types";
import { Request } from 'express';

@RWSCollection('antiflood_bans', { noId: true })
class AntifloodBans extends RWSModel<AntifloodBans> implements IAntifloodBansModelInterface {
    @IdType(String, {
        noAuto: true
    })
    ip: string;

    @TrackType(String)
    url: string;

    @TrackType(String, { required: true })
    agent: string;

    @TrackType(Object, { required: true })
    requestData: IRequestData;

    @TrackType(Number, { required: true })
    strikes: number;

    @TrackType(Date, { required: true })
    bannedUntil: Date;
    
    @TrackType(Boolean, { required: false })
    permaBan: boolean = false;

    @TrackType(Date, { required: true })
    created_at: Date;  
    
    private static getIp(req: Request): string {
        const forwarded = req.headers['x-forwarded-for'];
        if (typeof forwarded === 'string') {
            return forwarded.split(',')[0].trim();
        }
        return req.ip || 'unknown';
    }

    static async buildFromRequestData(req: Request): Promise<AntifloodBans> {
        const requestData: IRequestData = {
            headers: req.headers,
            payload: req.body
        };

        const antifloodBan = new AntifloodBans();
        antifloodBan.ip = AntifloodBans.getIp(req);
        antifloodBan.agent = req.headers['user-agent'] || '';
        antifloodBan.requestData = requestData;
        antifloodBan.strikes = 1;
        antifloodBan.url = req.originalUrl;
        antifloodBan.bannedUntil = new Date(Date.now() + (15 * 60 * 1000));
        antifloodBan.created_at = new Date();

        await antifloodBan.save();

        return antifloodBan;
    }

    static async recordStrike(req: Request): Promise<AntifloodBans> {
        const ip = AntifloodBans.getIp(req);
        const existing = await AntifloodBans.findOneBy({ conditions: { ip } });
        let ban = Array.isArray(existing) ? existing[0] : existing;

        if (!ban) {
            try {
                return await AntifloodBans.buildFromRequestData(req);
            } catch (err) {
                // A concurrent request may have inserted a record for this IP
                // between the lookup and the create (unique constraint on `ip`)
                // - re-fetch it and record the strike on the existing record.
                const raced = await AntifloodBans.findOneBy({ conditions: { ip } });
                ban = Array.isArray(raced) ? raced[0] : raced;

                if (!ban) {
                    throw err;
                }
            }
        }

        ban.url = req.originalUrl;
        ban.strikes += 1;
        if (ban.strikes < 3) {
            ban.bannedUntil = new Date(Date.now() + (15 * 60 * 1000));
        } else {
            ban.permaBan = true;
        }
        await ban.save();

        return ban;
    }
}

export default AntifloodBans;
