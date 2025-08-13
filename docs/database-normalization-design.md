# Database Normalization Design - Phase 2: Database Optimization

## 1. Introduction
This document outlines the database schema normalization changes as part of Phase 2: Database Optimization. The primary goals are:
- Normalize JSON fields into relational tables
- Improve customer-vehicle relationship modeling
- Enhance warranty management capabilities
- Replace enum-like text fields with proper lookup tables
- Optimize query performance through proper indexing

## 2. Current Schema Limitations
The existing schema has several optimization opportunities:
- **JSON fields** in multiple tables cause query inefficiencies
- Combined `customerVehicles` table creates data redundancy
- **Warranty data** is scattered across multiple tables
- **Enum-like text fields** prevent proper validation and constraints
- **Array fields** limit query capabilities and indexing

## 3. Proposed Schema Changes
```mermaid
erDiagram
    tenants ||--o{ users : "1:N"
    tenants ||--o{ customers : "1:N"
    tenants ||--o{ vehicles : "1:N"
    tenants ||--o{ warranties : "1:N"
    tenants ||--o{ service_requests : "1:N"
    tenants ||--o{ job_cards : "1:N"
    tenants ||--o{ service_request_technicians : "1:N"
    tenants ||--o{ job_card_issues : "1:N"
    tenants ||--o{ technician_log_parts : "1:N"
    
    customers ||--o{ customer_vehicle : "1:N"
    vehicles ||--o{ customer_vehicle : "1:N"
    vehicles ||--o{ warranties : "1:1"
    
    service_requests ||--o{ service_request_technicians : "1:N"
    users }o--o{ service_request_technicians : "1:N"
    
    service_requests ||--o{ job_cards : "1:1"
    job_cards ||--o{ job_card_issues : "1:N"
    
    technician_logs ||--o{ technician_log_parts : "1:N"
    inventory }o--o{ technician_log_parts : "1:N"
    
    service_types ||--o{ service_requests : "1:N"
    maintenance_types ||--o{ service_requests : "1:N"
    operation_types ||--o{ warehouse_operations : "1:N"

    customers {
        uuid id PK
        uuid tenant_id FK
        text name
        text phone
        text email
    }
    
    vehicles {
        uuid id PK
        uuid tenant_id FK
        text chassis_number
        text model
    }
    
    customer_vehicle {
        uuid id PK
        uuid customer_id FK
        uuid vehicle_id FK
    }
    
    warranties {
        uuid id PK
        uuid vehicle_id FK
        integer warranty_months
        timestamp warranty_end_date
    }
    
    service_request_technicians {
        uuid id PK
        uuid service_request_id FK
        uuid technician_id FK
    }
    
    job_card_issues {
        uuid id PK
        uuid job_card_id FK
        text issue_description
    }
    
    technician_log_parts {
        uuid id PK
        uuid technician_log_id FK
        uuid part_id FK
        integer quantity
    }
    
    service_types {
        uuid id PK
        text name
    }
    
    maintenance_types {
        uuid id PK
        text name
    }
    
    operation_types {
        uuid id PK
        text name
    }
```

## 4. Migration Strategy
### Step-by-Step Plan
1. **Create New Tables**: Execute `scripts/database-normalization-phase2-step1.sql`
2. **Migrate Data**: 
   - Backfill customers: `scripts/backfill_customers.sql`
   - Backfill vehicles: `scripts/backfill_vehicles.sql`
3. **Establish Relationships**: `scripts/database-normalization-phase2-step3.sql`
4. **Update References**: `scripts/database-normalization-phase2-step4.sql`
5. **Drop Redundant Columns**: `scripts/database-normalization-phase2-step5.sql`

### Indexing Strategy
- Create indexes on all foreign key columns
- Add composite indexes for common query patterns
- Implement partial indexes for frequently filtered columns

## 5. Data Backfill Process
### Backfill Sequence
1. Customers from `customerVehicles`
2. Vehicles from `customerVehicles`
3. Customer-vehicle relationships
4. Warranties from existing data
5. JSON array processing (using Node.js scripts)

### Validation Checks
```sql
-- Customer-vehicle relationship validation
SELECT COUNT(*) FROM customer_vehicle cv
LEFT JOIN customers c ON c.id = cv.customer_id
LEFT JOIN vehicles v ON v.id = cv.vehicle_id
WHERE c.id IS NULL OR v.id IS NULL;

-- Warranty data validation
SELECT COUNT(*) FROM warranties w
LEFT JOIN vehicles v ON v.id = w.vehicle_id
WHERE v.id IS NULL;
```

### Rollback Plan
1. Database snapshot before migration
2. Step-specific verification checkpoints
3. Automated rollback script to revert changes

## 6. Impact Analysis
### Affected Components
| Component | Impact Level | Required Changes |
|-----------|--------------|------------------|
| Service Requests | High | New customer/vehicle lookup logic |
| Job Cards | High | Issues reporting refactor |
| Parts Usage | Medium | New logging interface |
| Warranty Checks | High | Dedicated warranty service |

### Estimated Effort
- Backend: 18-24 hours
- Frontend: 12-16 hours
- Testing: 8 hours

## 7. Implementation Roadmap
```mermaid
gantt
    title Database Normalization Timeline
    dateFormat  YYYY-MM-DD
    section Migration
    Schema Design       :done,    des1, 2025-08-12, 1d
    Script Development  :active,  des2, 2025-08-13, 2d
    Test Migration      :         des3, 2025-08-15, 1d
    Production Cutover  :         des4, 2025-08-16, 1d
    Application Updates :         des5, 2025-08-17, 3d
```

## 8. SQL Script References
- `scripts/database-normalization-phase2-step1.sql`
- `scripts/backfill_customers.sql`
- `scripts/backfill_vehicles.sql`
- `scripts/backfill_warranties.sql`
- `scripts/process_json_arrays.js`
- `scripts/validate_normalization.sql`