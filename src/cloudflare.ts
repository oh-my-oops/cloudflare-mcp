const CLOUDFLARE_API_BASE = "https://api.cloudflare.com/client/v4";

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
  errors: Array<{ code: number; message: string }>;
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

export class CloudflareClient {
  private apiToken: string;

  constructor(config: CloudflareConfig) {
    this.apiToken = config.apiToken;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<CloudflareResponse<T>> {
    const url = `${CLOUDFLARE_API_BASE}${endpoint}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        Authorization: `Bearer ${this.apiToken}`,
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    const data = await response.json() as CloudflareResponse<T>;

    if (!data.success) {
      const errorMessages = data.errors.map((e) => e.message).join(", ");
      throw new Error(`Cloudflare API error: ${errorMessages}`);
    }

    return data;
  }

  // Zone/Domain operations
  async listZones(params?: {
    name?: string;
    status?: string;
    page?: number;
    per_page?: number;
  }): Promise<CloudflareResponse<Zone[]>> {
    const searchParams = new URLSearchParams();
    if (params?.name) searchParams.set("name", params.name);
    if (params?.status) searchParams.set("status", params.status);
    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.per_page) searchParams.set("per_page", params.per_page.toString());

    const query = searchParams.toString();
    return this.request<Zone[]>(`/zones${query ? `?${query}` : ""}`);
  }

  async getZone(zoneId: string): Promise<CloudflareResponse<Zone>> {
    return this.request<Zone>(`/zones/${zoneId}`);
  }

  // DNS Record operations
  async listDNSRecords(
    zoneId: string,
    params?: {
      type?: string;
      name?: string;
      content?: string;
      page?: number;
      per_page?: number;
    }
  ): Promise<CloudflareResponse<DNSRecord[]>> {
    const searchParams = new URLSearchParams();
    if (params?.type) searchParams.set("type", params.type);
    if (params?.name) searchParams.set("name", params.name);
    if (params?.content) searchParams.set("content", params.content);
    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.per_page) searchParams.set("per_page", params.per_page.toString());

    const query = searchParams.toString();
    return this.request<DNSRecord[]>(
      `/zones/${zoneId}/dns_records${query ? `?${query}` : ""}`
    );
  }

  async getDNSRecord(
    zoneId: string,
    recordId: string
  ): Promise<CloudflareResponse<DNSRecord>> {
    return this.request<DNSRecord>(`/zones/${zoneId}/dns_records/${recordId}`);
  }

  async createDNSRecord(
    zoneId: string,
    record: {
      type: string;
      name: string;
      content: string;
      ttl?: number;
      priority?: number;
      proxied?: boolean;
    }
  ): Promise<CloudflareResponse<DNSRecord>> {
    return this.request<DNSRecord>(`/zones/${zoneId}/dns_records`, {
      method: "POST",
      body: JSON.stringify(record),
    });
  }

  async updateDNSRecord(
    zoneId: string,
    recordId: string,
    record: {
      type?: string;
      name?: string;
      content?: string;
      ttl?: number;
      priority?: number;
      proxied?: boolean;
    }
  ): Promise<CloudflareResponse<DNSRecord>> {
    return this.request<DNSRecord>(`/zones/${zoneId}/dns_records/${recordId}`, {
      method: "PATCH",
      body: JSON.stringify(record),
    });
  }

  async deleteDNSRecord(
    zoneId: string,
    recordId: string
  ): Promise<CloudflareResponse<{ id: string }>> {
    return this.request<{ id: string }>(
      `/zones/${zoneId}/dns_records/${recordId}`,
      {
        method: "DELETE",
      }
    );
  }

  // SSL operations
  async getSSLUniversalSettings(zoneId: string): Promise<CloudflareResponse<SSLUniversalSettings>> {
    return this.request<SSLUniversalSettings>(`/zones/${zoneId}/ssl/universal/settings`);
  }

  async updateSSLUniversalSettings(
    zoneId: string,
    enabled: boolean
  ): Promise<CloudflareResponse<SSLUniversalSettings>> {
    return this.request<SSLUniversalSettings>(`/zones/${zoneId}/ssl/universal/settings`, {
      method: "PATCH",
      body: JSON.stringify({ enabled }),
    });
  }

  async listSSLCertificates(
    zoneId: string
  ): Promise<CloudflareResponse<SSLCertificatePack[]>> {
    return this.request<SSLCertificatePack[]>(`/zones/${zoneId}/ssl/certificate_packs`);
  }

  async getSSLVerification(
    zoneId: string
  ): Promise<CloudflareResponse<Array<{
    certificate_status: string;
    verification_type: string;
    verification_status: boolean;
    verification_info?: {
      record_name: string;
      record_target: string;
    };
  }>>> {
    return this.request(`/zones/${zoneId}/ssl/verification`);
  }

  // Analytics
  async getZoneAnalytics(
    zoneId: string,
    since: string,
    until: string
  ): Promise<CloudflareResponse<{
    totals: {
      requests: { all: number; cached: number; uncached: number };
      bandwidth: { all: number; cached: number; uncached: number };
      threats: { all: number };
      pageviews: { all: number };
      uniques: { all: number };
    };
  }>> {
    return this.request(
      `/zones/${zoneId}/analytics/dashboard?since=${since}&until=${until}`
    );
  }

  // Purge cache
  async purgeCache(
    zoneId: string,
    options: { purge_everything?: boolean; files?: string[]; tags?: string[] }
  ): Promise<CloudflareResponse<{ id: string }>> {
    return this.request(`/zones/${zoneId}/purge_cache`, {
      method: "POST",
      body: JSON.stringify(options),
    });
  }
}
