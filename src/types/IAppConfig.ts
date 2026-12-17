
import { IRWSResource } from './IRWSResource';
import { IPrefixedHTTProutes } from '../routing/routes';
import {IDbConfigParams, OpModelType, RWSModel} from '@rws-framework/db'
import { Request } from 'express';
import { IncomingHttpHeaders } from 'http';

export interface AuthRequest {
    headers: IncomingHttpHeaders,
    sourceDomain: string,
    callUrl?: string,
    isWS: boolean,    
    user?: RWSModel<any> | null
}

export default interface IAppConfig {  
    devMode?: boolean     
    secret_key: string    
    jwt_expiration_days?: number,
    domain?: string
    port?: number
    ws_port?: number
    db_type?: IDbConfigParams['db_type']
    db_url?: string
    db_name?: string    
    db_preview_features?: string[];
    db_extensions?: string[];
    db_prisma_output?: string    
    db_prisma_binary_targets?: string[]
    http_routes: IPrefixedHTTProutes[]
    user_model?: OpModelType<any>
    db_models?: OpModelType<any>[]
    ssl_cert?: string
    ssl_key?: string
    resources?: IRWSResource[]   
    front_routes?: Record<string, unknown>[]
    pub_dir?: string
    cors_domain?: string | string[]
    static_route?: string
    test_port?: number
    test_ws_port?: number
    noCoreController?: boolean
    logging?: {
        loki_port: number,
        loki_url: string,
        loki_login?: string,
        loki_pass?: string,
        app_name?: string,
        environment?: string,
        log_level?: string,
        service_name?: string
    }
    features?: {
        ws_enabled?: boolean
        routing_enabled?: boolean
        test_routes?: boolean
        ssl?: boolean
        antiflood?: {
            enabled?: boolean,
            logs?: boolean,
            suspiciousAgents?: string[],
            ignoredIPs?: string[],
            windowS?: number, // 60 seconds per window
            maxRequestsPerWindow?: number, // max total requests from a single IP within the window
            max404RequestsPerWindow?: number, // max 404 (missing resource) responses served to a single IP within the window, used to detect probing/scanners
            maxServeRequestsPerWindow?: number, // max static file requests served to a single IP within the window
            maxProbes?: number, // max probe signals (suspicious user agents, etc.) from a single IP within the window, tracked per IP regardless of route
            blockMinutes?: number, // duration of a temporary block after a threshold is exceeded
            maxStrikes?: number, // number of temporary blocks before a permanent ban is applied
        }
        auth?: {
            enabled?: boolean,
            auth_pub_key?: string,
            auth_alghoritm?: 'RS256' | null,
            auth_passphrase?: string,
            token_auth_callback?: (request: AuthRequest, decoded: unknown) => Promise<RWSModel<any> | null>,
            apikey_auth_callback?: (request: AuthRequest, apiKey: string) => Promise<RWSModel<any> | null>,
            custom_auth_callback?: Record<string, (request: AuthRequest, customToken: string) => Promise<RWSModel<any> | null>>
        },        
    } 
}