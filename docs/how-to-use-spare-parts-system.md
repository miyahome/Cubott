# How to Use the Spare Parts Tracking System

## Overview
The spare parts tracking system provides complete visibility from service to final collection. Here's how each user role interacts with the system and where to find key features.

## For Each User Role

### 🔧 **Technicians** - Service Execution
**Navigation: Technician Dashboard**

**Role in Parts Usage:**
- Perform actual service work and replace parts
- Inform supervisor about parts used during service
- Upload completion photos and videos
- **Note**: Supervisor handles parts recording in the system

**What Technicians Do:**
1. Receive job assignment from supervisor
2. Perform service and replace necessary parts
3. Report used parts to supervisor for system entry
4. Upload service completion documentation
5. Update job status to completed

### 👥 **Supervisors** - Complete Service Management
**Navigation: Job Cards + Parts Usage + Parts Audit**

**Job Card Creation (When Vehicle Arrives):**
1. Go to "Job Cards" and click "Create Job Card"
2. Select service request and assign technician
3. List all issues reported by customer/technician
4. Set estimated service hours

**Parts Usage Recording:**
1. Go to "Parts Usage" after technician reports parts used
2. Click "Add Parts Used" and fill in details:
   - Select the service request
   - Enter part number, name, quantity, cost
   - System tracks which technician used them
3. Send for manufacturer approval

**Ticket Closure (Critical Logic):**
- Can **only close tickets** after complete audit trail
- System checks all parts have been:
  - Recorded and sent for approval
  - Approved/rejected by manufacturer  
  - Approved parts issued from warehouse
  - Collection documented
- "Close Ticket" button only enabled when audit complete

### 🏭 **Manufacturers** - Approval Workflow
**Navigation: Manufacturer Dashboard + Approvals**

**Enhanced Approval Process:**
1. Dashboard shows pending approvals with parts usage details
2. Click on approval requests to see:
   - Service details and photos
   - Complete list of parts used
   - Individual part costs and justification
3. Approve or reject parts individually or in bulk
4. Approved parts automatically move to warehouse queue

### 📦 **Warehouse Staff** - Part Distribution
**Navigation: Warehouse Dashboard**

**Issuing Approved Parts:**
1. View list of manufacturer-approved parts
2. For each part ready for issue:
   - Select issue type (Customer or Adwita collection)
   - Enter recipient details
   - Take handover photo (mandatory)
   - Add verification notes
3. Complete the handover process
4. System tracks who collected what and when

### 👨‍💼 **Administrators** - Complete Oversight
**Navigation: Parts Audit + Analytics**

**Full Audit Trail Access:**
- Complete parts lifecycle tracking
- Cost analysis and approval rates
- Warranty claim summaries
- Performance metrics across all roles

## Complete Audit Trail - Step by Step

### 1. **Service Execution**
```
Technician uses parts → System records:
- Part details (number, name, quantity, cost)
- Who used it
- When it was used
- Which service request
- Automatic timestamp
```

### 2. **Manufacturer Review**
```
Manufacturer reviews → System tracks:
- Approval/rejection decision
- Decision timestamp
- Which manufacturer reviewed
- Approval reasoning
```

### 3. **Warehouse Operations**
```
Warehouse issues parts → System captures:
- Who received the parts
- Collection method (customer/Adwita)
- Handover photo
- Verification notes
- Issue timestamp
```

### 4. **Complete Visibility**
```
Parts Audit page shows:
- Complete timeline for each part
- All user interactions
- Photo documentation
- Cost tracking
- Status progression
```

## Key Features Demonstrated

### Real-Time Status Tracking
Every part moves through these statuses:
- ✅ Used During Service
- ⏳ Awaiting Manufacturer Approval  
- ✅ Approved by Manufacturer
- 📦 Issued from Warehouse
- 👤 Collected by Customer/Adwita

### Photo Documentation System
- Service completion photos (technicians)
- Handover photos (warehouse)
- Approval documentation (manufacturers)
- Complete visual audit trail

### Cost and Approval Analytics
- Real-time cost tracking
- Approval rate monitoring
- Warranty claim analysis
- Parts usage trends

### Role-Based Access Control
- Technicians: Add parts, update service status
- Supervisors: Oversight and reporting
- Manufacturers: Approval workflow
- Warehouse: Distribution and verification
- Administrators: Complete system access

## Database Schema Explanation

### How I Built the Complete Tracking System

**Job Cards Table**: Links supervisor job creation to technician work
- Tracks issues reported when vehicle arrives
- Manages technician assignments
- Monitors job progress status

**Service Parts Usage Table**: Core tracking of every part used
- Records part details and costs
- Links to service requests and job cards
- Tracks approval workflow progression
- Maintains complete audit timestamps

**Warehouse Operations Table**: Final distribution tracking
- Links to parts usage records
- Captures handover documentation
- Tracks collection details and photos
- Provides verification audit trail

## Implementation Benefits

### For Business Operations
- Immediate parts replacement (no waiting for approval)
- Complete cost tracking and control
- Warranty claim validation
- Audit compliance and documentation

### For Users
- Simple interfaces for each role
- Real-time visibility into part status
- Photo documentation for verification
- Comprehensive reporting capabilities

### For Management
- Complete audit trail from service to collection
- Cost analysis and approval rate tracking
- Performance monitoring across all operations
- Compliance and documentation for warranty claims

This system ensures that every spare part used in service is tracked from initial use through final collection, with complete documentation and photo verification at each critical step.