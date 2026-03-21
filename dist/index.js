#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema, } from "@modelcontextprotocol/sdk/types.js";
import { CloudflareClient } from "./cloudflare.js";
// Get API token from environment
const API_TOKEN = process.env.CLOUDFLARE_API_TOKEN;
if (!API_TOKEN) {
    console.error("Error: CLOUDFLARE_API_TOKEN environment variable is required");
    process.exit(1);
}
const client = new CloudflareClient({ apiToken: API_TOKEN });
// Define all tools
const tools = [
    // Zone/Domain tools
    {
        name: "list_zones",
        description: "List all domains/zones in your Cloudflare account",
        inputSchema: {
            type: "object",
            properties: {
                name: {
                    type: "string",
                    description: "Filter by domain name",
                },
                status: {
                    type: "string",
                    enum: ["active", "pending", "initializing", "moved", "deleted", "deactivated"],
                    description: "Filter by zone status",
                },
                page: {
                    type: "number",
                    description: "Page number (default: 1)",
                },
                per_page: {
                    type: "number",
                    description: "Results per page (default: 20, max: 50)",
                },
            },
        },
    },
    {
        name: "get_zone",
        description: "Get detailed information about a specific zone/domain",
        inputSchema: {
            type: "object",
            properties: {
                zone_id: {
                    type: "string",
                    description: "The zone ID",
                },
            },
            required: ["zone_id"],
        },
    },
    // DNS Record tools
    {
        name: "list_dns_records",
        description: "List DNS records for a zone",
        inputSchema: {
            type: "object",
            properties: {
                zone_id: {
                    type: "string",
                    description: "The zone ID",
                },
                type: {
                    type: "string",
                    enum: ["A", "AAAA", "CNAME", "MX", "TXT", "NS", "SRV", "CAA", "PTR"],
                    description: "Filter by record type",
                },
                name: {
                    type: "string",
                    description: "Filter by record name",
                },
                content: {
                    type: "string",
                    description: "Filter by record content",
                },
                page: {
                    type: "number",
                    description: "Page number",
                },
                per_page: {
                    type: "number",
                    description: "Results per page (max: 100)",
                },
            },
            required: ["zone_id"],
        },
    },
    {
        name: "get_dns_record",
        description: "Get a specific DNS record",
        inputSchema: {
            type: "object",
            properties: {
                zone_id: {
                    type: "string",
                    description: "The zone ID",
                },
                record_id: {
                    type: "string",
                    description: "The DNS record ID",
                },
            },
            required: ["zone_id", "record_id"],
        },
    },
    {
        name: "create_dns_record",
        description: "Create a new DNS record",
        inputSchema: {
            type: "object",
            properties: {
                zone_id: {
                    type: "string",
                    description: "The zone ID",
                },
                type: {
                    type: "string",
                    enum: ["A", "AAAA", "CNAME", "MX", "TXT", "NS", "SRV", "CAA", "PTR"],
                    description: "DNS record type",
                },
                name: {
                    type: "string",
                    description: "DNS record name (e.g., 'www' or '@' for root)",
                },
                content: {
                    type: "string",
                    description: "DNS record content (e.g., IP address for A record)",
                },
                ttl: {
                    type: "number",
                    description: "TTL in seconds (1 = automatic, min: 60, max: 86400)",
                },
                priority: {
                    type: "number",
                    description: "Priority (required for MX and SRV records)",
                },
                proxied: {
                    type: "boolean",
                    description: "Whether to proxy through Cloudflare (orange cloud)",
                },
            },
            required: ["zone_id", "type", "name", "content"],
        },
    },
    {
        name: "update_dns_record",
        description: "Update an existing DNS record",
        inputSchema: {
            type: "object",
            properties: {
                zone_id: {
                    type: "string",
                    description: "The zone ID",
                },
                record_id: {
                    type: "string",
                    description: "The DNS record ID to update",
                },
                type: {
                    type: "string",
                    enum: ["A", "AAAA", "CNAME", "MX", "TXT", "NS", "SRV", "CAA", "PTR"],
                    description: "New record type",
                },
                name: {
                    type: "string",
                    description: "New record name",
                },
                content: {
                    type: "string",
                    description: "New record content",
                },
                ttl: {
                    type: "number",
                    description: "New TTL in seconds",
                },
                priority: {
                    type: "number",
                    description: "New priority",
                },
                proxied: {
                    type: "boolean",
                    description: "Whether to proxy through Cloudflare",
                },
            },
            required: ["zone_id", "record_id"],
        },
    },
    {
        name: "delete_dns_record",
        description: "Delete a DNS record",
        inputSchema: {
            type: "object",
            properties: {
                zone_id: {
                    type: "string",
                    description: "The zone ID",
                },
                record_id: {
                    type: "string",
                    description: "The DNS record ID to delete",
                },
            },
            required: ["zone_id", "record_id"],
        },
    },
    // SSL tools
    {
        name: "get_ssl_universal_settings",
        description: "Get Universal SSL settings for a zone (enabled status and certificate authority)",
        inputSchema: {
            type: "object",
            properties: {
                zone_id: {
                    type: "string",
                    description: "The zone ID",
                },
            },
            required: ["zone_id"],
        },
    },
    {
        name: "update_ssl_universal_settings",
        description: "Enable or disable Universal SSL for a zone",
        inputSchema: {
            type: "object",
            properties: {
                zone_id: {
                    type: "string",
                    description: "The zone ID",
                },
                enabled: {
                    type: "boolean",
                    description: "Whether Universal SSL is enabled",
                },
            },
            required: ["zone_id", "enabled"],
        },
    },
    {
        name: "list_ssl_certificates",
        description: "List SSL certificate packs for a zone",
        inputSchema: {
            type: "object",
            properties: {
                zone_id: {
                    type: "string",
                    description: "The zone ID",
                },
            },
            required: ["zone_id"],
        },
    },
    {
        name: "get_ssl_verification",
        description: "Get SSL verification status for a zone",
        inputSchema: {
            type: "object",
            properties: {
                zone_id: {
                    type: "string",
                    description: "The zone ID",
                },
            },
            required: ["zone_id"],
        },
    },
    // Analytics & Cache
    {
        name: "get_zone_analytics",
        description: "Get analytics data for a zone",
        inputSchema: {
            type: "object",
            properties: {
                zone_id: {
                    type: "string",
                    description: "The zone ID",
                },
                since: {
                    type: "string",
                    description: "Start date (ISO 8601 format, e.g., 2024-01-01T00:00:00Z)",
                },
                until: {
                    type: "string",
                    description: "End date (ISO 8601 format)",
                },
            },
            required: ["zone_id", "since", "until"],
        },
    },
    {
        name: "purge_cache",
        description: "Purge cached content for a zone",
        inputSchema: {
            type: "object",
            properties: {
                zone_id: {
                    type: "string",
                    description: "The zone ID",
                },
                purge_everything: {
                    type: "boolean",
                    description: "Purge all cached content",
                },
                files: {
                    type: "array",
                    items: { type: "string" },
                    description: "Array of URLs to purge",
                },
                tags: {
                    type: "array",
                    items: { type: "string" },
                    description: "Array of cache tags to purge",
                },
            },
            required: ["zone_id"],
        },
    },
];
// Create server
const server = new Server({
    name: "cloudflare-mcp",
    version: "1.0.0",
}, {
    capabilities: {
        tools: {},
    },
});
// Handle list tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
    return { tools };
});
// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    try {
        let result;
        switch (name) {
            // Zone tools
            case "list_zones": {
                const params = args;
                result = await client.listZones(params);
                break;
            }
            case "get_zone": {
                const { zone_id } = args;
                result = await client.getZone(zone_id);
                break;
            }
            // DNS tools
            case "list_dns_records": {
                const { zone_id, ...params } = args;
                result = await client.listDNSRecords(zone_id, params);
                break;
            }
            case "get_dns_record": {
                const { zone_id, record_id } = args;
                result = await client.getDNSRecord(zone_id, record_id);
                break;
            }
            case "create_dns_record": {
                const { zone_id, ...record } = args;
                result = await client.createDNSRecord(zone_id, record);
                break;
            }
            case "update_dns_record": {
                const { zone_id, record_id, ...record } = args;
                result = await client.updateDNSRecord(zone_id, record_id, record);
                break;
            }
            case "delete_dns_record": {
                const { zone_id, record_id } = args;
                result = await client.deleteDNSRecord(zone_id, record_id);
                break;
            }
            // SSL tools
            case "get_ssl_universal_settings": {
                const { zone_id } = args;
                result = await client.getSSLUniversalSettings(zone_id);
                break;
            }
            case "update_ssl_universal_settings": {
                const { zone_id, enabled } = args;
                result = await client.updateSSLUniversalSettings(zone_id, enabled);
                break;
            }
            case "list_ssl_certificates": {
                const { zone_id } = args;
                result = await client.listSSLCertificates(zone_id);
                break;
            }
            case "get_ssl_verification": {
                const { zone_id } = args;
                result = await client.getSSLVerification(zone_id);
                break;
            }
            // Analytics & Cache
            case "get_zone_analytics": {
                const { zone_id, since, until } = args;
                result = await client.getZoneAnalytics(zone_id, since, until);
                break;
            }
            case "purge_cache": {
                const { zone_id, purge_everything, files, tags } = args;
                result = await client.purgeCache(zone_id, {
                    purge_everything,
                    files,
                    tags,
                });
                break;
            }
            default:
                throw new Error(`Unknown tool: ${name}`);
        }
        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify(result, null, 2),
                },
            ],
        };
    }
    catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        return {
            content: [
                {
                    type: "text",
                    text: `Error: ${errorMessage}`,
                },
            ],
            isError: true,
        };
    }
});
// Start server
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("Cloudflare MCP server started");
}
main().catch((error) => {
    console.error("Failed to start server:", error);
    process.exit(1);
});
