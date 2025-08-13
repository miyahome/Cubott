import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, FileText, Package, Eye, Download, Calendar, User, Wrench } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface AuditRecord {
  id: string;
  partNumber: string;
  partName: string;
  quantity: number;
  totalCost: number;
  status: string;
  serviceRequestId: string;
  ticketNumber: string;
  customerName: string;
  technicianName: string;
  usedAt: string;
  approvedAt?: string;
  warehouseIssuedAt?: string;
  collectedAt?: string;
  collectedBy?: string;
  warehouseOperation?: {
    recipientName: string;
    operationType: string;
    photoPath?: string;
  };
}

export default function PartsAudit() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateRange, setDateRange] = useState("all");

  // Get complete audit trail
  const { data: auditRecords = [], isLoading } = useQuery({
    queryKey: ["/api/parts-audit", { search: searchTerm, status: statusFilter, dateRange }],
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "used_during_service": return "bg-blue-100 text-blue-800";
      case "awaiting_manufacturer_approval": return "bg-yellow-100 text-yellow-800";
      case "approved_by_manufacturer": return "bg-green-100 text-green-800";
      case "rejected_by_manufacturer": return "bg-red-100 text-red-800";
      case "issued_from_warehouse": return "bg-purple-100 text-purple-800";
      case "collected_by_customer": return "bg-gray-100 text-gray-800";
      case "collected_by_adwita": return "bg-indigo-100 text-indigo-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getTimelineSteps = (record: AuditRecord) => {
    const steps = [
      {
        title: "Part Used",
        timestamp: record.usedAt,
        user: record.technicianName,
        icon: Wrench,
        completed: true
      }
    ];

    if (record.approvedAt) {
      steps.push({
        title: "Manufacturer Approved",
        timestamp: record.approvedAt,
        user: "Manufacturer",
        icon: FileText,
        completed: true
      });
    }

    if (record.warehouseIssuedAt) {
      steps.push({
        title: "Issued from Warehouse",
        timestamp: record.warehouseIssuedAt,
        user: "Warehouse Assistant",
        icon: Package,
        completed: true
      });
    }

    if (record.collectedAt) {
      steps.push({
        title: `Collected by ${record.collectedBy === "customer" ? "Customer" : "Adwita"}`,
        timestamp: record.collectedAt,
        user: record.warehouseOperation?.recipientName || "Unknown",
        icon: User,
        completed: true
      });
    }

    return steps;
  };

  const exportAuditTrail = () => {
    // This would generate and download a comprehensive audit report
    console.log("Exporting audit trail...");
  };

  const filteredRecords = auditRecords.filter((record: AuditRecord) => {
    const matchesSearch = 
      record.partNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.partName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.ticketNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.customerName.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || record.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  if (isLoading) {
    return <div className="flex items-center justify-center h-64">Loading audit trail...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Parts Audit Trail</h2>
          <p className="text-slate-600 mt-1">Complete tracking from service to collection</p>
        </div>
        <Button onClick={exportAuditTrail} variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Export Report
        </Button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Total Parts Tracked</p>
                <p className="text-2xl font-bold text-blue-600">{auditRecords.length}</p>
              </div>
              <Package className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Awaiting Approval</p>
                <p className="text-2xl font-bold text-amber-600">
                  {auditRecords.filter((r: AuditRecord) => r.status === "awaiting_manufacturer_approval").length}
                </p>
              </div>
              <Calendar className="h-8 w-8 text-amber-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Total Value</p>
                <p className="text-2xl font-bold text-green-600">
                  ₹{auditRecords.reduce((sum: number, r: AuditRecord) => sum + r.totalCost, 0).toFixed(2)}
                </p>
              </div>
              <FileText className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Completed</p>
                <p className="text-2xl font-bold text-purple-600">
                  {auditRecords.filter((r: AuditRecord) => r.collectedAt).length}
                </p>
              </div>
              <User className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Search parts, tickets, customers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="used_during_service">Used During Service</SelectItem>
                <SelectItem value="awaiting_manufacturer_approval">Awaiting Approval</SelectItem>
                <SelectItem value="approved_by_manufacturer">Approved</SelectItem>
                <SelectItem value="issued_from_warehouse">Issued from Warehouse</SelectItem>
                <SelectItem value="collected_by_customer">Collected by Customer</SelectItem>
                <SelectItem value="collected_by_adwita">Collected by Adwita</SelectItem>
              </SelectContent>
            </Select>
            <Select value={dateRange} onValueChange={setDateRange}>
              <SelectTrigger>
                <SelectValue placeholder="Date range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Time</SelectItem>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Audit Records */}
      <div className="space-y-4">
        {filteredRecords.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center text-slate-500">
              No audit records found matching your criteria.
            </CardContent>
          </Card>
        ) : (
          filteredRecords.map((record: AuditRecord) => (
            <Card key={record.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-slate-900">{record.partNumber}</h3>
                      <Badge className={getStatusColor(record.status)}>
                        {record.status.replace(/_/g, ' ').toUpperCase()}
                      </Badge>
                    </div>
                    <p className="text-slate-600 mb-2">{record.partName}</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-slate-600">
                      <div>
                        <span className="font-medium">Service:</span> {record.ticketNumber}
                      </div>
                      <div>
                        <span className="font-medium">Customer:</span> {record.customerName}
                      </div>
                      <div>
                        <span className="font-medium">Quantity:</span> {record.quantity}
                      </div>
                      <div>
                        <span className="font-medium">Value:</span> ₹{record.totalCost}
                      </div>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">
                    <Eye className="h-4 w-4 mr-1" />
                    View Details
                  </Button>
                </div>

                {/* Timeline */}
                <div className="border-t pt-4">
                  <h4 className="font-medium text-slate-900 mb-3">Audit Timeline</h4>
                  <div className="space-y-3">
                    {getTimelineSteps(record).map((step, index) => (
                      <div key={index} className="flex items-center space-x-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          step.completed ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-400'
                        }`}>
                          <step.icon className="h-4 w-4" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-slate-900">{step.title}</p>
                          <p className="text-xs text-slate-500">
                            {step.user} • {formatDistanceToNow(new Date(step.timestamp), { addSuffix: true })}
                          </p>
                        </div>
                        {record.warehouseOperation?.photoPath && index === getTimelineSteps(record).length - 1 && (
                          <Button variant="outline" size="sm">
                            <Eye className="h-4 w-4 mr-1" />
                            Photo
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}