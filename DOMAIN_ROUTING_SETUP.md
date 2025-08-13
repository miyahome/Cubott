# Domain-Based Routing Implementation

## Overview

Implemented domain-based tenant routing for the customer request form. Each dealer can have their own domain/subdomain, and customer requests automatically route to the correct tenant.

## How It Works

### Domain Configuration
```typescript
const DOMAIN_TENANT_MAPPING = {
  'prakash.agriflow.com': {
    tenantId: '0b916110-49e4-4102-a839-b86f4911cc3b',
    dealerName: 'Prakash Chelluri Dealer',
    theme: 'blue'
  },
  'adwitha.agriflow.com': {
    tenantId: '7f90e3a2-c7b7-4113-9ac9-d3a4d4d49f5c', 
    dealerName: 'Adwitha',
    theme: 'green'
  },
  'localhost': {
    tenantId: '7f90e3a2-c7b7-4113-9ac9-d3a4d4d49f5c',
    dealerName: 'Adwitha (Development)',
    theme: 'green'
  }
};
```

### Automatic Tenant Detection
- Customer visits `prakash.agriflow.com/customer-request`
- System automatically detects domain and routes to Prakash's tenant
- Form shows "Submitting request to: Prakash Chelluri Dealer"

### Features
- **Automatic routing**: No customer action required
- **Visual feedback**: Form shows which dealer will receive the request
- **Themed UI**: Different colors per dealer (blue/green)
- **Development support**: localhost defaults to a working tenant
- **Fallback handling**: Unknown domains use default tenant

## Deployment Scenarios

### Single Dealer Deployment
1. Deploy app to dealer's domain: `dealer.com`
2. Add domain mapping in `DOMAIN_TENANT_MAPPING`
3. All customer requests go to that dealer

### Multi-Dealer Platform
1. Set up subdomains: `prakash.platform.com`, `adwitha.platform.com`
2. Configure DNS to point to same application
3. Each subdomain automatically routes to correct dealer

### Local Development
- `localhost` and `localhost:5000` work out of the box
- Defaults to Adwitha Agros tenant for testing

## Configuration Steps

### 1. Add New Dealer Domain
```typescript
'newdealer.com': {
  tenantId: 'new-dealer-tenant-id',
  dealerName: 'New Dealer Name',
  theme: 'blue' // or 'green'
}
```

### 2. DNS Setup
Point domain/subdomain to your server:
```
prakash.agriflow.com -> Your Server IP
adwitha.agriflow.com -> Your Server IP
```

### 3. SSL Certificates
Configure SSL for all domains:
```bash
# Example with Let's Encrypt
certbot --nginx -d prakash.agriflow.com -d adwitha.agriflow.com
```

## Testing

### Local Testing with Host File
Add entries to `/etc/hosts` (Mac/Linux) or `C:\Windows\System32\drivers\etc\hosts` (Windows):
```
127.0.0.1 prakash.agriflow.local
127.0.0.1 adwitha.agriflow.local
```

Then test:
- `http://prakash.agriflow.local:5000/customer-request` → Prakash's tenant
- `http://adwitha.agriflow.local:5000/customer-request` → Adwitha's tenant

### Production Testing
1. Set up actual domains/subdomains
2. Verify each domain routes to correct tenant
3. Test customer request submissions
4. Check requests appear in correct dealer's dashboard

## Benefits

✅ **No customer confusion**: Clear which dealer they're contacting
✅ **Professional appearance**: Each dealer has their own domain
✅ **Automatic routing**: No manual tenant selection required
✅ **Scalable**: Easy to add new dealers
✅ **Branded experience**: Custom themes per dealer
✅ **SEO friendly**: Each dealer has their own domain authority

## Files Modified

- `client/src/pages/customer-request.tsx` - Added domain detection and routing
- Added tenant configuration mapping
- Dynamic UI theming based on tenant
- Automatic tenant ID selection for API calls

## Environment Variables (Optional)

For additional security, you can externalize tenant mappings:
```bash
# .env
VITE_TENANT_MAPPING='{"prakash.com":"tenant-id-1","adwitha.com":"tenant-id-2"}'
```

This implementation provides a professional, scalable solution for multi-tenant customer request routing.