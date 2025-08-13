# Spare Parts Tracking System - Complete Workflow

## Overview
This document outlines the comprehensive spare parts tracking system for the AgriFlow SaaS platform, designed to handle the complete lifecycle from service to manufacturer approval to warehouse distribution.

## Workflow Steps

### 1. Vehicle Arrival & Job Card Creation
**Actor: Supervisor**
- When vehicle arrives at service center, supervisor creates a Job Card
- Job Card includes:
  - Issues reported by customer/technician
  - Estimated service hours
  - Assigned technician
  - Status tracking (created → in_progress → parts_requested → awaiting_approval → completed)

### 2. Service Execution & Parts Usage Recording
**Actor: Supervisor**
- Technician performs service and identifies parts needed
- Parts are replaced immediately during service (before manufacturer approval)
- **Supervisor records parts usage** (technicians have limited app knowledge):
  - Parts used (part number, name, quantity, cost)
  - Which technician used them
  - When they were used
  - Link to job card and service request

### 3. Manufacturer Approval Process
**Actor: Manufacturer**
- Parts usage automatically sent for manufacturer approval
- Manufacturer reviews:
  - Service details
  - Parts used and costs
  - Photos/documentation
- Actions: Approve/Reject each part or entire request
- Approved parts move to "awaiting warehouse collection"

### 4. Warehouse Operations
**Actor: Warehouse Assistant**
- Views list of approved parts awaiting distribution
- Issues parts to either:
  - Customer (direct collection)
  - Adwita (company collection)
- Captures:
  - Photo of parts being handed over
  - Recipient details
  - Verification notes
  - Collection timestamp

### 5. Service Completion & Ticket Closure
**Actor: Supervisor**
- Technician uploads completion photos/videos
- Supervisor can only close ticket after complete audit trail:
  - All parts used must be tracked
  - Manufacturer approval completed (approved/rejected)
  - Approved parts issued from warehouse
  - Collection documented (customer/Adwita)
- System enforces audit trail completion before ticket closure

## Database Schema

### Job Cards Table
```sql
job_cards:
- id (UUID)
- service_request_id (FK)
- job_card_number (auto-generated)
- issues_reported (JSON array)
- estimated_hours
- status (created/in_progress/parts_requested/awaiting_approval/completed)
- created_by (supervisor)
- assigned_technician_id
```

### Service Parts Usage Table
```sql
service_parts_usage:
- id (UUID)
- service_request_id (FK)
- job_card_id (FK)
- part_number
- part_name
- quantity
- unit_price
- total_cost
- status (used_during_service/awaiting_approval/approved/rejected/issued/collected)
- used_by (technician)
- manufacturer_approved_at
- warehouse_issued_at
- collected_at
- collected_by (customer/adwita)
```

### Warehouse Operations Table
```sql
warehouse_operations:
- id (UUID)
- service_parts_usage_id (FK)
- operation_type (issue_to_customer/issue_to_adwita)
- recipient_name
- recipient_phone
- photo_path
- verification_notes
- issued_by (warehouse assistant)
```

## User Interfaces Required

### 1. Supervisor Dashboard (Enhanced)
- **Job Cards**: Create when vehicles arrive, assign technicians
- **Parts Usage Management**: Record parts used by technicians during service
- **Ticket Closure Control**: Can only close after complete audit trail
- **Parts Audit**: View complete tracking for all services

### 2. Technician Interface (Simplified)
- View assigned job cards
- Upload completion photos/videos
- Update service status
- **Note**: No parts recording (supervisor handles this)

### 3. Manufacturer Dashboard (Enhanced)
- Review parts usage for approval
- View service photos/documentation
- Approve/reject parts individually or in bulk
- Track approval history

### 4. Warehouse Dashboard (New)
- View approved parts awaiting distribution
- Issue parts to customers/Adwita
- Capture handover photos
- Track collection status

### 5. Parts Tracking Report
- Complete audit trail of part usage
- Cost tracking and approvals
- Warranty claim summaries
- Collection status reports

## Key Features

### Part Usage Tracking
- Real-time parts usage entry
- Automatic cost calculation
- Link to inventory management
- Approval workflow integration

### Photo Documentation
- Service completion photos
- Warehouse handover photos
- Manufacturer approval documentation
- Audit trail maintenance

### Status Management
- Real-time status updates
- Automated notifications
- Workflow progression tracking
- Exception handling

### Reporting & Analytics
- Parts usage reports
- Approval rate analytics
- Cost tracking summaries
- Warehouse efficiency metrics

## Implementation Priority

1. **Phase 1**: Job card creation and parts usage tracking
2. **Phase 2**: Manufacturer approval workflow enhancement
3. **Phase 3**: Warehouse operations dashboard
4. **Phase 4**: Reporting and analytics
5. **Phase 5**: Mobile interface for technicians

## Business Rules

### Parts Approval & Ticket Closure Logic
- Parts can be used before manufacturer approval (immediate service)
- Manufacturer approval required for warranty claims
- **Ticket closure restricted** until complete audit trail:
  - All parts → manufacturer review → approval/rejection
  - Approved parts → warehouse distribution → collection
  - System prevents ticket closure if audit incomplete
- Cost tracking for approved vs rejected parts

### Warehouse Operations
- Only approved parts can be issued
- Photo documentation mandatory
- Customer/Adwita collection options
- Verification process required

### Audit Requirements
- Complete trail from usage to collection
- Photo documentation at each step
- User tracking for all actions
- Timestamp recording for all operations

This system provides complete visibility and control over the spare parts lifecycle while maintaining the flexibility to service vehicles immediately.