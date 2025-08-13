// WhatsApp Tenant Configuration
// This file contains the mapping between WhatsApp Business accounts and tenants
// Update this file for different environments (development/production)

export interface WhatsAppTenantConfig {
  [key: string]: {
    tenantId: string;
    tenantName: string;
    description: string;
  };
}

// Configure WhatsApp to Tenant mappings here
export const WHATSAPP_TENANT_CONFIG: WhatsAppTenantConfig = {
  // Default mapping for development
  'default': {
    tenantId: '7b41e4b7-d42a-439c-a230-28d29d9f349a',
    tenantName: 'Adwitha Agros',
    description: 'Development environment - Adwitha Agros'
  },
  
  // Add more WhatsApp Business accounts as needed:
  // 'business_account_id_1': {
  //   tenantId: 'tenant-uuid-1',
  //   tenantName: 'Dealer Name 1',
  //   description: 'Production - Dealer 1 WhatsApp Business'
  // },
  // 'business_account_id_2': {
  //   tenantId: 'tenant-uuid-2', 
  //   tenantName: 'Dealer Name 2',
  //   description: 'Production - Dealer 2 WhatsApp Business'
  // },
};

// Helper function to get tenant ID from WhatsApp business account
export function getTenantFromWhatsAppConfig(businessId?: string): string {
  const key = businessId || 'default';
  const config = WHATSAPP_TENANT_CONFIG[key];
  
  if (config) {
    console.log(`WhatsApp mapping: ${key} -> ${config.tenantId} (${config.tenantName})`);
    return config.tenantId;
  }
  
  // Fallback to default if mapping not found
  const defaultConfig = WHATSAPP_TENANT_CONFIG['default'];
  console.log(`No mapping found for ${key}, using default: ${defaultConfig.tenantId} (${defaultConfig.tenantName})`);
  return defaultConfig.tenantId;
}

// Function to list all configured mappings (useful for debugging)
export function listWhatsAppMappings(): void {
  console.log('WhatsApp Tenant Mappings:');
  Object.entries(WHATSAPP_TENANT_CONFIG).forEach(([key, config]) => {
    console.log(`  ${key}: ${config.tenantId} (${config.tenantName}) - ${config.description}`);
  });
}