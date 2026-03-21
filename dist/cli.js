#!/usr/bin/env node
import { Command } from "commander";
import { CloudflareClient } from "./cloudflare.js";
const program = new Command();
// Get API token from environment
function getClient() {
    const apiToken = process.env.CLOUDFLARE_API_TOKEN;
    if (!apiToken) {
        console.error("Error: CLOUDFLARE_API_TOKEN environment variable is required");
        process.exit(1);
    }
    return new CloudflareClient({ apiToken });
}
// Output helper - always JSON for easy parsing
function output(data) {
    console.log(JSON.stringify(data, null, 2));
}
// Error handler
function handleError(error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(JSON.stringify({ error: message }));
    process.exit(1);
}
program
    .name("cloudflare-cli")
    .description("CLI for Cloudflare domain management - DNS, SSL, Cache, and Analytics")
    .version("1.0.0");
// ============ ZONES ============
const zones = program.command("zones").description("Manage Cloudflare zones/domains");
zones
    .command("list")
    .description("List all zones")
    .option("-n, --name <name>", "Filter by domain name")
    .option("-s, --status <status>", "Filter by status (active, pending, etc)")
    .option("-p, --page <page>", "Page number", parseInt)
    .option("--per-page <count>", "Results per page", parseInt)
    .action(async (options) => {
    try {
        const client = getClient();
        const result = await client.listZones({
            name: options.name,
            status: options.status,
            page: options.page,
            per_page: options.perPage,
        });
        output(result.result);
    }
    catch (error) {
        handleError(error);
    }
});
zones
    .command("get <zoneId>")
    .description("Get zone details by ID")
    .action(async (zoneId) => {
    try {
        const client = getClient();
        const result = await client.getZone(zoneId);
        output(result.result);
    }
    catch (error) {
        handleError(error);
    }
});
// ============ DNS ============
const dns = program.command("dns").description("Manage DNS records");
dns
    .command("list <zoneId>")
    .description("List DNS records for a zone")
    .option("-t, --type <type>", "Filter by record type (A, AAAA, CNAME, MX, TXT, etc)")
    .option("-n, --name <name>", "Filter by record name")
    .option("-c, --content <content>", "Filter by content")
    .option("-p, --page <page>", "Page number", parseInt)
    .option("--per-page <count>", "Results per page", parseInt)
    .action(async (zoneId, options) => {
    try {
        const client = getClient();
        const result = await client.listDNSRecords(zoneId, {
            type: options.type,
            name: options.name,
            content: options.content,
            page: options.page,
            per_page: options.perPage,
        });
        output(result.result);
    }
    catch (error) {
        handleError(error);
    }
});
dns
    .command("get <zoneId> <recordId>")
    .description("Get a specific DNS record")
    .action(async (zoneId, recordId) => {
    try {
        const client = getClient();
        const result = await client.getDNSRecord(zoneId, recordId);
        output(result.result);
    }
    catch (error) {
        handleError(error);
    }
});
dns
    .command("create <zoneId>")
    .description("Create a new DNS record")
    .requiredOption("-t, --type <type>", "Record type (A, AAAA, CNAME, MX, TXT, NS, SRV, CAA, PTR)")
    .requiredOption("-n, --name <name>", "Record name (e.g., www, @, subdomain)")
    .requiredOption("-c, --content <content>", "Record content (IP address, hostname, etc)")
    .option("--ttl <ttl>", "TTL in seconds (1 = auto)", parseInt, 1)
    .option("--priority <priority>", "Priority (for MX, SRV records)", parseInt)
    .option("--proxied", "Enable Cloudflare proxy (orange cloud)")
    .option("--no-proxied", "Disable Cloudflare proxy (grey cloud)")
    .action(async (zoneId, options) => {
    try {
        const client = getClient();
        const result = await client.createDNSRecord(zoneId, {
            type: options.type.toUpperCase(),
            name: options.name,
            content: options.content,
            ttl: options.ttl,
            priority: options.priority,
            proxied: options.proxied,
        });
        output(result.result);
    }
    catch (error) {
        handleError(error);
    }
});
dns
    .command("update <zoneId> <recordId>")
    .description("Update an existing DNS record")
    .option("-t, --type <type>", "Record type")
    .option("-n, --name <name>", "Record name")
    .option("-c, --content <content>", "Record content")
    .option("--ttl <ttl>", "TTL in seconds", parseInt)
    .option("--priority <priority>", "Priority", parseInt)
    .option("--proxied", "Enable Cloudflare proxy")
    .option("--no-proxied", "Disable Cloudflare proxy")
    .action(async (zoneId, recordId, options) => {
    try {
        const client = getClient();
        const record = {};
        if (options.type)
            record.type = options.type.toUpperCase();
        if (options.name)
            record.name = options.name;
        if (options.content)
            record.content = options.content;
        if (options.ttl)
            record.ttl = options.ttl;
        if (options.priority)
            record.priority = options.priority;
        if (options.proxied !== undefined)
            record.proxied = options.proxied;
        const result = await client.updateDNSRecord(zoneId, recordId, record);
        output(result.result);
    }
    catch (error) {
        handleError(error);
    }
});
dns
    .command("delete <zoneId> <recordId>")
    .description("Delete a DNS record")
    .action(async (zoneId, recordId) => {
    try {
        const client = getClient();
        const result = await client.deleteDNSRecord(zoneId, recordId);
        output(result.result);
    }
    catch (error) {
        handleError(error);
    }
});
// ============ SSL ============
const ssl = program.command("ssl").description("Manage SSL/TLS settings");
ssl
    .command("settings <zoneId>")
    .description("Get Universal SSL settings")
    .action(async (zoneId) => {
    try {
        const client = getClient();
        const result = await client.getSSLUniversalSettings(zoneId);
        output(result.result);
    }
    catch (error) {
        handleError(error);
    }
});
ssl
    .command("enable <zoneId>")
    .description("Enable Universal SSL")
    .action(async (zoneId) => {
    try {
        const client = getClient();
        const result = await client.updateSSLUniversalSettings(zoneId, true);
        output(result.result);
    }
    catch (error) {
        handleError(error);
    }
});
ssl
    .command("disable <zoneId>")
    .description("Disable Universal SSL")
    .action(async (zoneId) => {
    try {
        const client = getClient();
        const result = await client.updateSSLUniversalSettings(zoneId, false);
        output(result.result);
    }
    catch (error) {
        handleError(error);
    }
});
ssl
    .command("certificates <zoneId>")
    .description("List SSL certificate packs")
    .action(async (zoneId) => {
    try {
        const client = getClient();
        const result = await client.listSSLCertificates(zoneId);
        output(result.result);
    }
    catch (error) {
        handleError(error);
    }
});
ssl
    .command("verification <zoneId>")
    .description("Get SSL verification status")
    .action(async (zoneId) => {
    try {
        const client = getClient();
        const result = await client.getSSLVerification(zoneId);
        output(result.result);
    }
    catch (error) {
        handleError(error);
    }
});
// ============ CACHE ============
const cache = program.command("cache").description("Manage cache");
cache
    .command("purge <zoneId>")
    .description("Purge cache")
    .option("-a, --all", "Purge everything")
    .option("-f, --files <urls...>", "Specific URLs to purge")
    .option("-t, --tags <tags...>", "Cache tags to purge")
    .action(async (zoneId, options) => {
    try {
        const client = getClient();
        const purgeOptions = {};
        if (options.all) {
            purgeOptions.purge_everything = true;
        }
        else if (options.files) {
            purgeOptions.files = options.files;
        }
        else if (options.tags) {
            purgeOptions.tags = options.tags;
        }
        else {
            console.error("Error: Specify --all, --files, or --tags");
            process.exit(1);
        }
        const result = await client.purgeCache(zoneId, purgeOptions);
        output(result.result);
    }
    catch (error) {
        handleError(error);
    }
});
// ============ ANALYTICS ============
const analytics = program.command("analytics").description("View analytics");
analytics
    .command("dashboard <zoneId>")
    .description("Get zone analytics dashboard")
    .requiredOption("-s, --since <date>", "Start date (ISO format or relative: -1d, -7d, -30d)")
    .requiredOption("-u, --until <date>", "End date (ISO format or relative: now)")
    .action(async (zoneId, options) => {
    try {
        const client = getClient();
        // Parse relative dates
        const parseDate = (input) => {
            if (input === "now")
                return new Date().toISOString();
            if (input.startsWith("-")) {
                const match = input.match(/^-(\d+)([dhm])$/);
                if (match) {
                    const [, num, unit] = match;
                    const ms = unit === "d"
                        ? parseInt(num) * 24 * 60 * 60 * 1000
                        : unit === "h"
                            ? parseInt(num) * 60 * 60 * 1000
                            : parseInt(num) * 60 * 1000;
                    return new Date(Date.now() - ms).toISOString();
                }
            }
            return input; // Assume ISO format
        };
        const since = parseDate(options.since);
        const until = parseDate(options.until);
        const result = await client.getZoneAnalytics(zoneId, since, until);
        output(result.result);
    }
    catch (error) {
        handleError(error);
    }
});
// Parse and execute
program.parse();
