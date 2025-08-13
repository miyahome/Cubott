import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Eye, Edit, Send, FileText, Plus, Printer, Trash2, Users } from "lucide-react";

interface RequestTableProps {
  requests: any[];
  isLoading: boolean;
  onViewJobCard?: (request: any) => void;
  onEdit?: (request: any) => void;
  onSendForApproval?: (request: any) => void;
  onCreateJobCard?: (request: any) => void;
  onEditJobCard?: (request: any) => void;
  onPrintJobCard?: (request: any) => void;
  onDelete?: (request: any) => void;
  onReassignTechnicians?: (request: any) => void;
  jobCardsData?: { [key: string]: any }; // Job card data mapped by service request ID
  userRole?: string; // User role to determine if delete button should be shown
  technicians?: any[]; // List of available technicians for assignment
}

const getStatusBadge = (status: string) => {
  const statusMap = {
    pending: { label: "Pending", variant: "secondary" as const },
    approved: { label: "Approved", variant: "default" as const },
    assigned: { label: "Assigned", variant: "default" as const },
    in_progress: { label: "In Progress", variant: "default" as const },
    awaiting_parts: { label: "Pending Warehouse", variant: "secondary" as const },
    completed: { label: "Completed", variant: "default" as const },
    cancelled: { label: "Cancelled", variant: "destructive" as const },
    pending_manufacturer_approval: { label: "Pending Approval", variant: "secondary" as const },
  };
  
  const config = statusMap[status as keyof typeof statusMap] || { label: status, variant: "secondary" as const };
  return <Badge variant={config.variant}>{config.label}</Badge>;
};

const getTypeBadge = (type: string) => {
  const typeMap = {
    oil_change: { label: "Oil Change", className: "bg-blue-100 text-blue-800" },
    breakdown: { label: "Breakdown", className: "bg-red-100 text-red-800" },
    warranty_claim: { label: "Warranty Claim", className: "bg-purple-100 text-purple-800" },
    other: { label: "Other", className: "bg-gray-100 text-gray-800" },
  };
  
  const config = typeMap[type as keyof typeof typeMap] || { label: type, className: "bg-gray-100 text-gray-800" };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.className}`}>
      {config.label}
    </span>
  );
};



export function RequestTable({ 
  requests, 
  isLoading, 
  onViewJobCard, 
  onEdit, 
  onSendForApproval,
  onCreateJobCard,
  onEditJobCard,
  onPrintJobCard,
  onDelete,
  onReassignTechnicians,
  jobCardsData = {},
  userRole = "",
  technicians = []
}: RequestTableProps) {
  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-slate-200 rounded"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (requests.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p className="text-slate-600">No service requests found.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ticket #</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Chassis #</TableHead>
              <TableHead>Request Type</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Assigned Technicians</TableHead>
              <TableHead>Job Card</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {requests.map((request) => (
              <TableRow key={request.id}>
                <TableCell>
                  <span className="font-mono text-sm font-semibold text-primary">
                    {request.ticketNumber}
                  </span>
                </TableCell>
                <TableCell>
                  <div>
                    <p className="font-medium text-slate-900">{request.customerName || 'N/A'}</p>
                    <p className="text-sm text-slate-600">{request.customerPhone || 'N/A'}</p>
                  </div>
                </TableCell>
                <TableCell>
                  <span className="font-mono text-sm">{request.chassisNumber || 'N/A'}</span>
                </TableCell>
                <TableCell>
                  {getTypeBadge(request.type)}
                </TableCell>
                <TableCell>
                  {getStatusBadge(request.status)}
                </TableCell>
                <TableCell>
                  <div className="flex items-center space-x-2">
                    {(() => {
                      // Parse assigned technicians from JSON
                      let assignedTechnicians = [];
                      
                      try {
                        if (request.assignedTechnicians && request.assignedTechnicians !== "[]") {
                          assignedTechnicians = JSON.parse(request.assignedTechnicians);
                        }
                      } catch (e) {
                        assignedTechnicians = [];
                      }
                      
                      // Fallback to single technician if available and no array technicians
                      if (assignedTechnicians.length === 0 && request.assignedTechnicianId) {
                        assignedTechnicians = [request.assignedTechnicianId];
                      }

                      if (assignedTechnicians.length === 0) {
                        return <span className="text-gray-500 text-sm">Not assigned</span>;
                      }

                      // Show technician names
                      const technicianNames = assignedTechnicians.map((techId: string) => {
                        const tech = technicians.find(t => t.id === techId);
                        return tech?.username || `Unknown (${techId.slice(0, 8)})`;
                      });

                      return (
                        <div className="flex flex-col space-y-1">
                          {technicianNames.map((name: string, index: number) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {name}
                            </Badge>
                          ))}
                        </div>
                      );
                    })()}
                    {(userRole === 'supervisor' || userRole === 'admin') && onReassignTechnicians && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onReassignTechnicians(request)}
                        className="h-6 w-6 p-0 ml-2"
                        title="Reassign Technicians"
                      >
                        <Users className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center space-x-1">
                    {(() => {
                      const jobCard = jobCardsData[request.id];
                      const isPending = request.status === 'pending';
                      const isCompleted = request.status === 'completed' || request.status === 'cancelled';
                      
                      if (isPending) {
                        // Pending tickets - show Create only
                        return (
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => onCreateJobCard?.(request)}
                            className="h-8 w-8 p-0"
                            title="Create Job Card"
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        );
                      }
                      
                      if (isCompleted) {
                        // Completed/Cancelled tickets - show View and Print only
                        return (
                          <>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => onViewJobCard?.(request)}
                              className="h-8 w-8 p-0"
                              title="View Job Card"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => onPrintJobCard?.(request)}
                              className="h-8 w-8 p-0"
                              title="Print Job Card"
                            >
                              <Printer className="h-4 w-4" />
                            </Button>
                          </>
                        );
                      }
                      
                      // All other statuses (assigned, in_progress, etc.) - show Edit, View, Print
                      return (
                        <>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => onEditJobCard?.(request)}
                            className="h-8 w-8 p-0"
                            title="Edit Job Card"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => onViewJobCard?.(request)}
                            className="h-8 w-8 p-0"
                            title="View Job Card"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => onPrintJobCard?.(request)}
                            className="h-8 w-8 p-0"
                            title="Print Job Card"
                          >
                            <Printer className="h-4 w-4" />
                          </Button>
                        </>
                      );
                    })()}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center space-x-1">

                    {onSendForApproval && 
                     request.status !== 'completed' && 
                     request.status !== 'cancelled' &&
                     request.status !== 'approved' &&
                     request.status !== 'pending_manufacturer_approval' && 
                     request.status !== 'awaiting_parts' &&
                     request.partsUsageCount > 0 && 
                     !request.hasProcessedParts && (
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => onSendForApproval(request)}
                        className="h-8 w-8 p-0"
                        title="Send for Manufacturer Approval"
                      >
                        <Send className="h-4 w-4" />
                      </Button>
                    )}
                    
                    {/* Delete button - only for admin users */}
                    {onDelete && userRole === 'admin' && (
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => onDelete(request)}
                        className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                        title="Delete Service Request"
                        data-testid={`delete-service-request-${request.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}
