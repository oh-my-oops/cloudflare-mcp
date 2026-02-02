# Cloudflare MCP Server

MCP server for managing Cloudflare domains - DNS records, SSL certificates, and Zone operations.

## Features

### Zone/Domain Management
- `list_zones` - List all domains in your account
- `get_zone` - Get details of a specific zone

### DNS Records
- `list_dns_records` - List DNS records for a zone
- `get_dns_record` - Get details of a specific record
- `create_dns_record` - Create new DNS record (A, AAAA, CNAME, MX, TXT, NS, SRV, CAA, PTR)
- `update_dns_record` - Update existing DNS record
- `delete_dns_record` - Delete a DNS record

### SSL/TLS
- `get_ssl_universal_settings` - Get Universal SSL settings (enabled status, certificate authority)
- `update_ssl_universal_settings` - Enable or disable Universal SSL
- `list_ssl_certificates` - List SSL certificate packs
- `get_ssl_verification` - Check SSL verification status

### Analytics & Cache
- `get_zone_analytics` - Get analytics data for a zone
- `purge_cache` - Purge cached content (all, by URL, or by tag)

## Installation

```bash
npm install
npm run build
```

## Configuration

### 1. Get API Token from Cloudflare

1. Login to [Cloudflare Dashboard](https://dash.cloudflare.com)
2. Go to **My Profile** → **API Tokens**
3. Click **Create Token**
4. Create a custom token with the following permissions:
   - Zone → Zone: Read
   - Zone → DNS: Edit
   - Zone → SSL and Certificates: Edit
   - Zone → Analytics: Read
   - Zone → Cache Purge: Purge

### 2. Add to Claude Desktop

Add to `~/Library/Application Support/Claude/claude_desktop_config.json` (macOS) or `%APPDATA%\Claude\claude_desktop_config.json` (Windows):

```json
{
  "mcpServers": {
    "cloudflare": {
      "command": "node",
      "args": ["/path/to/cloudflare-mcp/dist/index.js"],
      "env": {
        "CLOUDFLARE_API_TOKEN": "your-api-token-here"
      }
    }
  }
}
```

### 3. Add to Claude Code

Add to `~/.claude/settings.json`:

```json
{
  "mcpServers": {
    "cloudflare": {
      "command": "node",
      "args": ["/path/to/cloudflare-mcp/dist/index.js"],
      "env": {
        "CLOUDFLARE_API_TOKEN": "your-api-token-here"
      }
    }
  }
}
```

## Usage Examples

### List all domains
```
list_zones
```

### Create an A record
```
create_dns_record zone_id="xxx" type="A" name="www" content="1.2.3.4" proxied=true
```

### Create a CNAME record
```
create_dns_record zone_id="xxx" type="CNAME" name="blog" content="example.com" proxied=true
```

### Create an MX record
```
create_dns_record zone_id="xxx" type="MX" name="@" content="mail.example.com" priority=10
```

### Update a DNS record
```
update_dns_record zone_id="xxx" record_id="yyy" content="5.6.7.8"
```

### Delete a DNS record
```
delete_dns_record zone_id="xxx" record_id="yyy"
```

### Check SSL status
```
get_ssl_universal_settings zone_id="xxx"
list_ssl_certificates zone_id="xxx"
```

### Purge all cache
```
purge_cache zone_id="xxx" purge_everything=true
```

### Purge specific URLs
```
purge_cache zone_id="xxx" files=["https://example.com/style.css", "https://example.com/script.js"]
```

## Development

```bash
# Build
npm run build

# Watch mode
npm run dev

# Test with MCP Inspector
npm run inspector
```

## License

MIT
