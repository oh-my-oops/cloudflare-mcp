# Cloudflare MCP Server

MCP server để quản lý domain Cloudflare - DNS records, SSL certificates, và Zone operations.

## Tính năng

### Zone/Domain Management
- `list_zones` - Liệt kê tất cả domains trong tài khoản
- `get_zone` - Xem chi tiết một zone

### DNS Records
- `list_dns_records` - Liệt kê DNS records
- `get_dns_record` - Xem chi tiết một record
- `create_dns_record` - Tạo DNS record mới (A, AAAA, CNAME, MX, TXT, NS, SRV, CAA, PTR)
- `update_dns_record` - Cập nhật DNS record
- `delete_dns_record` - Xóa DNS record

### SSL/TLS
- `get_ssl_settings` - Xem cài đặt SSL
- `update_ssl_settings` - Thay đổi SSL mode (off, flexible, full, strict)
- `list_ssl_certificates` - Liệt kê SSL certificates
- `get_ssl_verification` - Kiểm tra trạng thái SSL verification

### Analytics & Cache
- `get_zone_analytics` - Xem analytics data
- `purge_cache` - Xóa cache (all, by URL, by tag)

## Cài đặt

```bash
npm install
npm run build
```

## Cấu hình

### 1. Lấy API Token từ Cloudflare

1. Đăng nhập [Cloudflare Dashboard](https://dash.cloudflare.com)
2. Vào **My Profile** → **API Tokens**
3. Click **Create Token**
4. Chọn template **Edit zone DNS** hoặc tạo custom token với permissions:
   - Zone: Read
   - DNS: Edit
   - SSL and Certificates: Read/Edit
   - Analytics: Read
   - Cache Purge: Purge

### 2. Thêm vào Claude Desktop

Thêm vào file `~/Library/Application Support/Claude/claude_desktop_config.json`:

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

### 3. Thêm vào Claude Code

Thêm vào file `~/.claude/settings.json`:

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

## Sử dụng

### Liệt kê domains
```
list_zones
```

### Tạo A record
```
create_dns_record zone_id="xxx" type="A" name="www" content="1.2.3.4" proxied=true
```

### Tạo CNAME record
```
create_dns_record zone_id="xxx" type="CNAME" name="blog" content="example.com" proxied=true
```

### Xóa cache
```
purge_cache zone_id="xxx" purge_everything=true
```

## Development

```bash
# Watch mode
npm run dev

# Test với MCP Inspector
npm run inspector
```

## License

MIT
