import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Package, Camera, User, Phone, FileText, CheckCircle } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface ApprovedPart {
  id: string;
  partNumber: string;
  partName: string;
  quantity: number;
  serviceRequestId: string;
  ticketNumber: string;
  customerName: string;
  customerPhone: string;
  manufacturerApprovedAt: string;
  status: string;
  notes?: string;
}

export default function WarehouseDashboard() {
  const { toast } = useToast();
  const [showIssueDialog, setShowIssueDialog] = useState(false);
  const [selectedPart, setSelectedPart] = useState<ApprovedPart | null>(null);
  const [issueData, setIssueData] = useState({
    operationType: "issue_to_customer",
    recipientName: "",
    recipientPhone: "",
    verificationNotes: "",
    photo: null as File | null
  });

  // Get approved parts awaiting warehouse issue
  const { data: approvedParts = [], isLoading } = useQuery({
    queryKey: ["/api/warehouse/approved-parts"],
    refetchInterval: 30000, // Auto-refresh every 30 seconds
    refetchIntervalInBackground: true
  });

  // Get warehouse operations history
  const { data: warehouseHistory = [] } = useQuery({
    queryKey: ["/api/warehouse/operations"],
    refetchInterval: 30000, // Auto-refresh every 30 seconds
    refetchIntervalInBackground: true
  });

  const issuePartMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const token = localStorage.getItem("authToken");
      const response = await fetch("/api/warehouse/operations", {
        method: "POST",
        headers: {
          ...(token && { "Authorization": `Bearer ${token}` })
        },
        body: formData
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(`${response.status}: ${error.message}`);
      }
      
      return response.json();
    },
    onSuccess: () => {
      // Invalidate warehouse-related queries
      queryClient.invalidateQueries({ queryKey: ["/api/warehouse/approved-parts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/warehouse/operations"] });
      // Also invalidate parts tracking for real-time updates across dashboards
      queryClient.invalidateQueries({ queryKey: ["/api/parts-replacement-tracking"] });
      queryClient.invalidateQueries({ queryKey: ["/api/service-requests"] });
      setShowIssueDialog(false);
      setSelectedPart(null);
      setIssueData({
        operationType: "issue_to_customer",
        recipientName: "",
        recipientPhone: "",
        verificationNotes: "",
        photo: null
      });
      toast({ title: "Part issued successfully" });
    },
    onError: () => {
      toast({ title: "Failed to issue part", variant: "destructive" });
    },
  });

  const handleIssuePart = (part: ApprovedPart) => {
    setSelectedPart(part);
    setIssueData({
      ...issueData,
      recipientName: part.customerName,
      recipientPhone: part.customerPhone || ""
    });
    setShowIssueDialog(true);
  };

  const handleSubmitIssue = () => {
    if (!selectedPart || !issueData.recipientName || !issueData.photo) {
      toast({ title: "Please fill all required fields and add a photo", variant: "destructive" });
      return;
    }

    const formData = new FormData();
    formData.append("servicePartsUsageId", selectedPart.id);
    formData.append("operationType", issueData.operationType);
    formData.append("recipientName", issueData.recipientName);
    formData.append("recipientPhone", issueData.recipientPhone || "");
    formData.append("verificationNotes", issueData.verificationNotes || "");
    if (issueData.photo) {
      formData.append("photo", issueData.photo);
    }

    console.log("Submitting warehouse operation with data:", {
      servicePartsUsageId: selectedPart.id,
      operationType: issueData.operationType,
      recipientName: issueData.recipientName,
      recipientPhone: issueData.recipientPhone,
      verificationNotes: issueData.verificationNotes,
      hasPhoto: !!issueData.photo
    });

    issuePartMutation.mutate(formData);
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-64">Loading warehouse data...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Warehouse Operations</h2>
        <p className="text-slate-600 mt-1">Manage part distribution to customers and Adwita</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Awaiting Issue</p>
                <p className="text-2xl font-bold text-amber-600">{approvedParts.length}</p>
              </div>
              <Package className="h-8 w-8 text-amber-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Issued Today</p>
                <p className="text-2xl font-bold text-green-600">
                  {warehouseHistory.filter((op: any) => 
                    new Date(op.createdAt).toDateString() === new Date().toDateString()
                  ).length}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Total Operations</p>
                <p className="text-2xl font-bold text-blue-600">{warehouseHistory.length}</p>
              </div>
              <FileText className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Approved Parts Awaiting Issue */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Package className="h-5 w-5 mr-2" />
            Parts Approved by Manufacturer - Ready for Issue
          </CardTitle>
        </CardHeader>
        <CardContent>
          {approvedParts.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              No approved parts awaiting issue at the moment.
            </div>
          ) : (
            <div className="space-y-4">
              {approvedParts.map((part: ApprovedPart) => (
                <div key={part.id} className="border border-slate-200 rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="font-semibold text-slate-900">{part.partNumber}</h3>
                        <Badge className="bg-green-100 text-green-800">Approved</Badge>
                      </div>
                      <p className="text-slate-600 mb-2">{part.partName}</p>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-slate-600">
                        <div>
                          <span className="font-medium">Customer:</span> {part.customerName}
                        </div>
                        <div>
                          <span className="font-medium">Service:</span> {part.ticketNumber}
                        </div>
                        <div>
                          <span className="font-medium">Quantity:</span> {part.quantity}
                        </div>
                        <div>
                          <span className="font-medium">Value:</span> ₹{part.totalCost}
                        </div>
                      </div>
                      <p className="text-xs text-slate-500 mt-2">
                        Approved: {new Date(part.approvedAt).toLocaleString()}
                      </p>
                    </div>
                    <Button onClick={() => handleIssuePart(part)}>
                      Issue Part
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Warehouse Operations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <FileText className="h-5 w-5 mr-2" />
            Recent Operations History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {warehouseHistory.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              No warehouse operations recorded yet.
            </div>
          ) : (
            <div className="space-y-4">
              {warehouseHistory.slice(0, 10).map((operation: any) => (
                <div key={operation.id} className="border border-slate-200 rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="font-semibold text-slate-900">{operation.partNumber}</h3>
                        <Badge className={
                          operation.operationType === "issue_to_customer" 
                            ? "bg-blue-100 text-blue-800" 
                            : "bg-purple-100 text-purple-800"
                        }>
                          {operation.operationType === "issue_to_customer" ? "Customer" : "Adwita"}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm text-slate-600">
                        <div>
                          <span className="font-medium">Recipient:</span> {operation.recipientName}
                        </div>
                        <div>
                          <span className="font-medium">Phone:</span> {operation.recipientPhone}
                        </div>
                        <div>
                          <span className="font-medium">Issued:</span> {new Date(operation.createdAt).toLocaleString()}
                        </div>
                      </div>
                      {operation.verificationNotes && (
                        <p className="text-sm text-slate-600 mt-2">
                          <span className="font-medium">Notes:</span> {operation.verificationNotes}
                        </p>
                      )}
                    </div>
                    {operation.photoPath && (
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => window.open(`/uploads/${operation.photoPath}`, '_blank')}
                      >
                        <Camera className="h-4 w-4 mr-1" />
                        View Photo
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Issue Part Dialog */}
      <Dialog open={showIssueDialog} onOpenChange={setShowIssueDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Issue Part to Recipient</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {selectedPart && (
              <div className="bg-slate-50 p-3 rounded-lg">
                <p className="font-medium">{selectedPart.partNumber}</p>
                <p className="text-sm text-slate-600">{selectedPart.partName}</p>
                <p className="text-sm text-slate-600">Qty: {selectedPart.quantity} | ₹{selectedPart.totalCost}</p>
              </div>
            )}
            
            <div>
              <Label>Issue To</Label>
              <select
                value={issueData.operationType}
                onChange={(e) => setIssueData({...issueData, operationType: e.target.value})}
                className="w-full p-2 border border-slate-300 rounded-md"
              >
                <option value="issue_to_customer">Customer Collection</option>
                <option value="issue_to_adwita">Issue to Dealer</option>
              </select>
            </div>

            <div>
              <Label htmlFor="recipientName">Recipient Name</Label>
              <Input
                id="recipientName"
                value={issueData.recipientName || ""}
                onChange={(e) => setIssueData({...issueData, recipientName: e.target.value})}
                placeholder="Full name of person collecting"
              />
            </div>

            <div>
              <Label htmlFor="recipientPhone">Phone Number</Label>
              <Input
                id="recipientPhone"
                value={issueData.recipientPhone || ""}
                onChange={(e) => setIssueData({...issueData, recipientPhone: e.target.value})}
                placeholder="Contact number"
              />
            </div>

            <div>
              <Label htmlFor="photo">Handover Photo (Required)</Label>
              <input
                id="photo"
                type="file"
                accept="image/*"
                onChange={(e) => setIssueData({...issueData, photo: e.target.files?.[0] || null})}
                className="w-full p-2 border border-slate-300 rounded-md"
              />
              <p className="text-xs text-slate-500 mt-1">Photo of parts being handed over for verification</p>
            </div>

            <div>
              <Label htmlFor="notes">Verification Notes</Label>
              <textarea
                id="notes"
                value={issueData.verificationNotes || ""}
                onChange={(e) => setIssueData({...issueData, verificationNotes: e.target.value})}
                className="w-full p-2 border border-slate-300 rounded-md"
                rows={3}
                placeholder="Any additional notes about the handover..."
              />
            </div>

            <div className="flex space-x-2 pt-4">
              <Button onClick={handleSubmitIssue} disabled={issuePartMutation.isPending}>
                {issuePartMutation.isPending ? "Processing..." : "Issue Part"}
              </Button>
              <Button variant="outline" onClick={() => setShowIssueDialog(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}