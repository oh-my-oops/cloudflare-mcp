const CLOUDFLARE_API_BASE = "https://api.cloudflare.com/client/v4";
export class CloudflareClient {
    apiToken;
    constructor(config) {
        this.apiToken = config.apiToken;
    }
    async request(endpoint, options = {}) {
        const url = `${CLOUDFLARE_API_BASE}${endpoint}`;
        const response = await fetch(url, {
            ...options,
            headers: {
                Authorization: `Bearer ${this.apiToken}`,
                "Content-Type": "application/json",
                ...options.headers,
            },
        });
        const data = await response.json();
        if (!data.success) {
            const errorMessages = data.errors.map((e) => e.message).join(", ");
            throw new Error(`Cloudflare API error: ${errorMessages}`);
        }
        return data;
    }
    // Zone/Domain operations
    async listZones(params) {
        const searchParams = new URLSearchParams();
        if (params?.name)
            searchParams.set("name", params.name);
        if (params?.status)
            searchParams.set("status", params.status);
        if (params?.page)
            searchParams.set("page", params.page.toString());
        if (params?.per_page)
            searchParams.set("per_page", params.per_page.toString());
        const query = searchParams.toString();
        return this.request(`/zones${query ? `?${query}` : ""}`);
    }
    async getZone(zoneId) {
        return this.request(`/zones/${zoneId}`);
    }
    // DNS Record operations
    async listDNSRecords(zoneId, params) {
        const searchParams = new URLSearchParams();
        if (params?.type)
            searchParams.set("type", params.type);
        if (params?.name)
            searchParams.set("name", params.name);
        if (params?.content)
            searchParams.set("content", params.content);
        if (params?.page)
            searchParams.set("page", params.page.toString());
        if (params?.per_page)
            searchParams.set("per_page", params.per_page.toString());
        const query = searchParams.toString();
        return this.request(`/zones/${zoneId}/dns_records${query ? `?${query}` : ""}`);
    }
    async getDNSRecord(zoneId, recordId) {
        return this.request(`/zones/${zoneId}/dns_records/${recordId}`);
    }
    async createDNSRecord(zoneId, record) {
        return this.request(`/zones/${zoneId}/dns_records`, {
            method: "POST",
            body: JSON.stringify(record),
        });
    }
    async updateDNSRecord(zoneId, recordId, record) {
        return this.request(`/zones/${zoneId}/dns_records/${recordId}`, {
            method: "PATCH",
            body: JSON.stringify(record),
        });
    }
    async deleteDNSRecord(zoneId, recordId) {
        return this.request(`/zones/${zoneId}/dns_records/${recordId}`, {
            method: "DELETE",
        });
    }
    // SSL operations
    async getSSLUniversalSettings(zoneId) {
        return this.request(`/zones/${zoneId}/ssl/universal/settings`);
    }
    async updateSSLUniversalSettings(zoneId, enabled) {
        return this.request(`/zones/${zoneId}/ssl/universal/settings`, {
            method: "PATCH",
            body: JSON.stringify({ enabled }),
        });
    }
    async listSSLCertificates(zoneId) {
        return this.request(`/zones/${zoneId}/ssl/certificate_packs`);
    }
    async getSSLVerification(zoneId) {
        return this.request(`/zones/${zoneId}/ssl/verification`);
    }
    // Analytics
    async getZoneAnalytics(zoneId, since, until) {
        return this.request(`/zones/${zoneId}/analytics/dashboard?since=${since}&until=${until}`);
    }
    // Purge cache
    async purgeCache(zoneId, options) {
        return this.request(`/zones/${zoneId}/purge_cache`, {
            method: "POST",
            body: JSON.stringify(options),
        });
    }
}
