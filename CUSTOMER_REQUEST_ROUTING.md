# Customer Request Form - Tenant Routing Issue

## Current Problem

The customer request form requires dealer authentication, but customers should be able to submit requests without logging in.

## Current Temporary Fix

I've set the form to use a default tenant ID (Adwitha Agros) for all customer requests. This is a **temporary solution** that works for single-dealer deployments.

## Proper Solutions for Multi-Tenant Deployment

### Option 1: Domain-Based Routing (Recommended)
Each dealer has their own domain:
```
prakash.agriflow.com -> Prakash's tenant
adwitha.agriflow.com -> Adwitha's tenant
```

**Implementation:**
```typescript
// In customer-request.tsx
const getTenantFromDomain = () => {
  const domain = window.location.hostname;
  const tenantMapping = {
    'prakash.agriflow.com': 'prakash-tenant-id',
    'adwitha.agriflow.com': 'adwitha-tenant-id',
    'localhost': 'default-tenant-id' // for development
  };
  return tenantMapping[domain] || 'default-tenant-id';
};
```

### Option 2: Dealer Selection Form
Add dealer selection to the customer request form:
```typescript
const [selectedDealer, setSelectedDealer] = useState("");
const [dealers, setDealers] = useState([]);

// Fetch available dealers
useEffect(() => {
  fetch('/api/public/dealers').then(res => res.json()).then(setDealers);
}, []);
```

### Option 3: URL-Based Routing
Each dealer shares a unique URL:
```
/customer-request/prakash
/customer-request/adwitha
```

**Implementation:**
```typescript
// In App.tsx
<Route path="/customer-request/:dealerSlug" component={CustomerRequest} />

// In customer-request.tsx
const { dealerSlug } = useParams();
const tenantId = getDealerTenantId(dealerSlug);
```

### Option 4: Environment Configuration
Configure tenant ID via environment variables for single-dealer deployments:
```bash
# .env
VITE_DEFAULT_TENANT_ID=prakash-tenant-id
VITE_DEALER_NAME="Prakash Chelluri Dealer"
```

## Current Implementation Status

✅ **Working**: Customers can submit requests without authentication
✅ **Working**: Requests go to Adwitha Agros tenant
❌ **Issue**: All requests go to the same tenant (not truly multi-tenant)
❌ **Issue**: No way to route requests to different dealers

## Recommended Next Steps

1. **For single dealer deployment**: Use environment variables (Option 4)
2. **For multiple dealers on subdomains**: Implement domain-based routing (Option 1)
3. **For shared hosting**: Add dealer selection form (Option 2)

## Files Modified

- `client/src/pages/customer-request.tsx` - Removed authentication requirement
- Added fallback tenant ID for customer requests
- Updated UI to show which dealer receives the request

## Testing

- [x] Customer can submit request without logging in
- [x] Form shows which dealer will receive the request
- [x] File uploads work correctly
- [ ] Test with multiple dealer configurations
- [ ] Test domain-based routing (if implemented)