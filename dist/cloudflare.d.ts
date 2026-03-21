export interface CloudflareConfig {
    apiToken: string;
}
export interface Zone {
    id: string;
    name: string;
    status: string;
    paused: boolean;
    type: string;
    name_servers: string[];
    created_on: string;
    modified_on: string;
}
export interface DNSRecord {
    id: string;
    zone_id: string;
    zone_name: string;
    name: string;
    type: string;
    content: string;
    proxied: boolean;
    ttl: number;
    priority?: number;
    created_on: string;
    modified_on: string;
}
export interface SSLUniversalSettings {
    enabled: boolean;
    certificate_authority: string;
}
export interface SSLCertificatePack {
    id: string;
    type: string;
    hosts: string[];
    status: string;
    primary_certificate: string;
    certificates: Array<{
        id: string;
        hosts: string[];
        issuer: string;
        signature: string;
        status: string;
        expires_on: string;
        uploaded_on: string;
        modified_on: string;
    }>;
    validity_days: number;
    validation_method: string;
    certificate_authority: string;
    created_on: string;
}
export interface CloudflareResponse<T> {
    success: boolean;
    errors: Array<{
        code: number;
        message: string;
    }>;
    messages: string[];
    result: T;
    result_info?: {
        page: number;
        per_page: number;
        total_pages: number;
        count: number;
        total_count: number;
    };
}
export declare class CloudflareClient {
    private apiToken;
    constructor(config: CloudflareConfig);
    private request;
    listZones(params?: {
        name?: string;
        status?: string;
        page?: number;
        per_page?: number;
    }): Promise<CloudflareResponse<Zone[]>>;
    getZone(zoneId: string): Promise<CloudflareResponse<Zone>>;
    listDNSRecords(zoneId: string, params?: {
        type?: string;
        name?: string;
        content?: string;
        page?: number;
        per_page?: number;
    }): Promise<CloudflareResponse<DNSRecord[]>>;
    getDNSRecord(zoneId: string, recordId: string): Promise<CloudflareResponse<DNSRecord>>;
    createDNSRecord(zoneId: string, record: {
        type: string;
        name: string;
        content: string;
        ttl?: number;
        priority?: number;
        proxied?: boolean;
    }): Promise<CloudflareResponse<DNSRecord>>;
    updateDNSRecord(zoneId: string, recordId: string, record: {
        type?: string;
        name?: string;
        content?: string;
        ttl?: number;
        priority?: number;
        proxied?: boolean;
    }): Promise<CloudflareResponse<DNSRecord>>;
    deleteDNSRecord(zoneId: string, recordId: string): Promise<CloudflareResponse<{
        id: string;
    }>>;
    getSSLUniversalSettings(zoneId: string): Promise<CloudflareResponse<SSLUniversalSettings>>;
    updateSSLUniversalSettings(zoneId: string, enabled: boolean): Promise<CloudflareResponse<SSLUniversalSettings>>;
    listSSLCertificates(zoneId: string): Promise<CloudflareResponse<SSLCertificatePack[]>>;
    getSSLVerification(zoneId: string): Promise<CloudflareResponse<Array<{
        certificate_status: string;
        verification_type: string;
        verification_status: boolean;
        verification_info?: {
            record_name: string;
            record_target: string;
        };
    }>>>;
    getZoneAnalytics(zoneId: string, since: string, until: string): Promise<CloudflareResponse<{
        totals: {
            requests: {
                all: number;
                cached: number;
                uncached: number;
            };
            bandwidth: {
                all: number;
                cached: number;
                uncached: number;
            };
            threats: {
                all: number;
            };
            pageviews: {
                all: number;
            };
            uniques: {
                all: number;
            };
        };
    }>>;
    purgeCache(zoneId: string, options: {
        purge_everything?: boolean;
        files?: string[];
        tags?: string[];
    }): Promise<CloudflareResponse<{
        id: string;
    }>>;
}
