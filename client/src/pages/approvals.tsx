import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle, XCircle, Clock, FileText, Eye, AlertTriangle, Image, Download, Wrench, Package } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { StatsCard } from "@/components/common/stats-card";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";
import { getStoredToken } from "@/lib/auth";

// Media Viewer Component
function MediaViewer({ serviceRequestId, handleViewMedia, handleDownloadMedia }: { 
  serviceRequestId: string,
  handleViewMedia: (mediaId: string) => void,
  handleDownloadMedia: (mediaId: string, fileName: string) => void
}) {
  const { data: mediaFiles = [], isLoading } = useQuery({
    queryKey: ["/api/service-requests", serviceRequestId, "media"],
  });

  if (isLoading) return <div className="text-sm text-slate-500">Loading media...</div>;
  
  if (mediaFiles.length === 0) {
    return (
      <div className="mb-4">
        <p className="text-sm text-slate-600 mb-2">Uploaded Media</p>
        <p className="text-sm text-slate-500">No media files uploaded</p>
      </div>
    );
  }

  return (
    <div className="mb-4">
      <p className="text-sm text-slate-600 mb-2">Uploaded Media ({mediaFiles.length} files)</p>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
        {mediaFiles.map((media: any, index: number) => (
          <div key={media.id} className="border rounded-lg p-2">
            <div className="flex items-center space-x-2">
              <Image className="h-4 w-4 text-blue-500" />
              <span className="text-xs truncate">{media.fileName}</span>
            </div>
            <div className="flex space-x-1 mt-1">
              <Button 
                size="sm" 
                variant="outline" 
                className="text-xs h-6"
                onClick={() => handleViewMedia(media.id)}
              >
                <Eye className="h-3 w-3 mr-1" />
                View
              </Button>
              <Button 
                size="sm" 
                variant="outline" 
                className="text-xs h-6"
                onClick={() => handleDownloadMedia(media.id, media.fileName)}
              >
                <Download className="h-3 w-3 mr-1" />
                Download
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Approvals() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Handle media viewing with authentication
  const handleViewMedia = async (mediaId: string) => {
    try {
      const token = getStoredToken();
      const response = await fetch(`/api/media/${mediaId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        window.open(url, '_blank');
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } else {
        const error = await response.json();
        toast({
          title: "Access Error",
          description: error.message || "Failed to view media",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Error viewing media:', error);
      toast({
        title: "Error",
        description: "Failed to view media file",
        variant: "destructive"
      });
    }
  };

  // Handle media download with authentication
  const handleDownloadMedia = async (mediaId: string, fileName: string) => {
    try {
      const token = getStoredToken();
      const response = await fetch(`/api/media/${mediaId}/download`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } else {
        const error = await response.json();
        toast({
          title: "Download Error",
          description: error.message || "Failed to download media",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Error downloading media:', error);
      toast({
        title: "Error",
        description: "Failed to download media file",
        variant: "destructive"
      });
    }
  };
  
  const [statusFilter, setStatusFilter] = useState("pending");

  const { data: approvals = [], isLoading } = useQuery({
    queryKey: ["/api/approvals"],
  });

  const filteredApprovals = approvals.filter((approval: any) => {
    if (statusFilter === "all") return true;
    if (statusFilter === "pending") return approval.status === "pending_manufacturer_approval";
    return approval.status === statusFilter;
  });

  // Individual part approval mutations
  const [rejectionReason, setRejectionReason] = useState("");
  const [rejectionDialogOpen, setRejectionDialogOpen] = useState(false);
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);

  const approvePartMutation = useMutation({
    mutationFn: async (partId: string) => {
      return apiRequest("PATCH", `/api/parts/${partId}/approve`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/approvals"] });
      toast({
        title: "Success",
        description: "Part approved successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to approve part",
        variant: "destructive",
      });
    },
  });

  const rejectPartMutation = useMutation({
    mutationFn: async ({ partId, rejectionReason }: { partId: string; rejectionReason: string }) => {
      return apiRequest("PATCH", `/api/parts/${partId}/reject`, { rejectionReason });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/approvals"] });
      setRejectionDialogOpen(false);
      setRejectionReason("");
      setSelectedPartId(null);
      toast({
        title: "Success",
        description: "Part rejected successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to reject part",
        variant: "destructive",
      });
    },
  });

  const handleRejectPart = (partId: string) => {
    setSelectedPartId(partId);
    setRejectionDialogOpen(true);
  };

  const confirmRejectPart = () => {
    if (selectedPartId && rejectionReason.trim()) {
      rejectPartMutation.mutate({ partId: selectedPartId, rejectionReason });
    }
  };

  const approveMutation = useMutation({
    mutationFn: async ({ id, action }: { id: string; action: 'approve' | 'reject' }) => {
      return apiRequest("PATCH", `/api/approvals/${id}`, { status: action === 'approve' ? 'approved' : 'rejected' });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/approvals"] });
      toast({
        title: "Success",
        description: "Approval status updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update approval status",
        variant: "destructive",
      });
    },
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending_manufacturer_approval':
        return <Badge className="bg-amber-100 text-amber-800"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
      case 'approved':
        return <Badge className="bg-green-100 text-green-800"><CheckCircle className="h-3 w-3 mr-1" />Approved</Badge>;
      case 'rejected':
      case 'cancelled':
        return <Badge className="bg-red-100 text-red-800"><XCircle className="h-3 w-3 mr-1" />Rejected</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return <Badge variant="destructive"><AlertTriangle className="h-3 w-3 mr-1" />Urgent</Badge>;
      case 'high':
        return <Badge className="bg-orange-100 text-orange-800">High</Badge>;
      default:
        return <Badge variant="outline">Normal</Badge>;
    }
  };

  const getPartStatusBadge = (status: string) => {
    switch (status) {
      case 'used_during_service':
        return <Badge className="bg-blue-100 text-blue-800"><Wrench className="h-3 w-3 mr-1" />Used</Badge>;
      case 'approved_by_manufacturer':
        return <Badge className="bg-green-100 text-green-800"><CheckCircle className="h-3 w-3 mr-1" />Approved</Badge>;
      case 'rejected_by_manufacturer':
        return <Badge className="bg-red-100 text-red-800"><XCircle className="h-3 w-3 mr-1" />Rejected</Badge>;
      case 'awaiting_warehouse_distribution':
        return <Badge className="bg-amber-100 text-amber-800"><Package className="h-3 w-3 mr-1" />Awaiting Warehouse</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-slate-200 rounded w-64 mb-2"></div>
          <div className="h-4 bg-slate-200 rounded w-48"></div>
        </div>
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-slate-200 p-6 animate-pulse">
              <div className="h-24"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Approval Center</h2>
          <p className="text-slate-600 mt-1">Review and approve warranty claims and service requests</p>
        </div>
        <div className="flex items-center space-x-4">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Requests</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatsCard
          title="Pending Approvals"
          value={filteredApprovals.filter(a => a.status === 'pending_manufacturer_approval').length}
          icon={Clock}
          iconColor="bg-amber-100 text-amber-600"
          valueColor="text-amber-600"
          onClick={() => setStatusFilter('pending')}
        />
        <StatsCard
          title="Approved Today"
          value={filteredApprovals.filter(a => a.status === 'approved').length}
          icon={CheckCircle}
          iconColor="bg-green-100 text-green-600"
          valueColor="text-green-600"
          onClick={() => setStatusFilter('approved')}
        />
        <StatsCard
          title="Rejected"
          value={filteredApprovals.filter(a => a.status === 'rejected' || a.status === 'cancelled').length}
          icon={XCircle}
          iconColor="bg-red-100 text-red-600"
          valueColor="text-red-600"
          onClick={() => setStatusFilter('rejected')}
        />
        <StatsCard
          title="Total Requests"
          value={approvals?.length || 0}
          icon={FileText}
          iconColor="bg-blue-100 text-blue-600"
          onClick={() => setStatusFilter('all')}
        />
      </div>

      {/* Approval Requests */}
      <div className="space-y-4">
        {filteredApprovals.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <FileText className="h-12 w-12 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-600">No approval requests found.</p>
            </CardContent>
          </Card>
        ) : (
          filteredApprovals.map((approval: any) => (
            <Card key={approval.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-3">
                      <h3 className="font-semibold text-slate-900">
                        {approval.type === 'warranty_claim' ? 'Warranty Claim' : 'Service Request'} - {approval.ticketNumber}
                      </h3>
                      {getStatusBadge(approval.status)}
                      {getPriorityBadge(approval.priority)}
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <p className="text-sm text-slate-600">Customer</p>
                        <p className="font-medium">{approval.customerName}</p>
                      </div>
                      <div>
                        <p className="text-sm text-slate-600">Chassis Number</p>
                        <p className="font-medium">{approval.chassisNumber}</p>
                      </div>
                      <div>
                        <p className="text-sm text-slate-600">Submitted</p>
                        <p className="font-medium">{formatDistanceToNow(new Date(approval.createdAt))} ago</p>
                      </div>
                      <div>
                        <p className="text-sm text-slate-600">Estimated Cost</p>
                        <p className="font-medium text-green-600">₹{approval.estimatedCost?.toLocaleString() || 'TBD'}</p>
                      </div>
                    </div>
                    
                    <div className="mb-4">
                      <p className="text-sm text-slate-600 mb-1">Description</p>
                      <p className="text-sm">{approval.description}</p>
                    </div>

                    {/* Other Complaints Section from Job Card */}
                    {approval.jobCard?.otherComplaints && (
                      <div className="mb-4">
                        <p className="text-sm text-slate-600 mb-1">Other Complaints</p>
                        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                          <p className="text-sm text-amber-800">{approval.jobCard.otherComplaints}</p>
                        </div>
                      </div>
                    )}

                    <MediaViewer 
                      serviceRequestId={approval.id} 
                      handleViewMedia={handleViewMedia}
                      handleDownloadMedia={handleDownloadMedia}
                    />
                    
                    {/* Parts Usage Section */}
                    {approval.partsUsage && approval.partsUsage.length > 0 && (
                      <div className="mt-4">
                        <h4 className="font-medium text-slate-900 mb-3 flex items-center">
                          <Package className="h-4 w-4 mr-2" />
                          Parts Used ({approval.partsUsage.length})
                        </h4>
                        <div className="space-y-2">
                          {approval.partsUsage.map((part: any) => (
                            <div 
                              key={part.id} 
                              className="bg-slate-50 rounded-lg p-3 flex items-center justify-between"
                            >
                              <div className="flex-1">
                                <div className="flex items-center space-x-3 mb-1">
                                  <span className="font-medium text-slate-900">{part.partName}</span>
                                  {getPartStatusBadge(part.status)}
                                </div>
                                <div className="text-sm text-slate-600">
                                  <p>Part Number: <span className="font-mono">{part.partNumber}</span></p>
                                  <p>Quantity: {part.quantity}</p>
                                  {part.rejectionReason && (
                                    <p className="text-red-600 mt-1">
                                      Rejection Reason: {part.rejectionReason}
                                    </p>
                                  )}
                                </div>
                              </div>
                              
                              {/* Individual part approval buttons */}
                              {approval.status === 'pending_manufacturer_approval' && 
                               part.status === 'used_during_service' && (
                                <div className="flex space-x-2 ml-4">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleRejectPart(part.id)}
                                    disabled={rejectPartMutation.isPending}
                                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                  >
                                    <XCircle className="h-3 w-3 mr-1" />
                                    Reject
                                  </Button>
                                  <Button
                                    size="sm"
                                    onClick={() => approvePartMutation.mutate(part.id)}
                                    disabled={approvePartMutation.isPending}
                                    className="bg-green-600 hover:bg-green-700"
                                  >
                                    <CheckCircle className="h-3 w-3 mr-1" />
                                    Approve
                                  </Button>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Bulk approval buttons - kept for requests without individual parts */}
                  {approval.status === 'pending_manufacturer_approval' && 
                   (!approval.partsUsage || approval.partsUsage.length === 0) && (
                    <div className="flex space-x-2 ml-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => approveMutation.mutate({ id: approval.id, action: 'reject' })}
                        disabled={approveMutation.isPending}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <XCircle className="h-4 w-4 mr-1" />
                        Reject
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => approveMutation.mutate({ id: approval.id, action: 'approve' })}
                        disabled={approveMutation.isPending}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Approve
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Rejection Reason Dialog */}
      <Dialog open={rejectionDialogOpen} onOpenChange={setRejectionDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reject Part</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="rejectionReason">Rejection Reason *</Label>
              <Textarea
                id="rejectionReason"
                placeholder="Please provide a detailed reason for rejecting this part..."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                className="mt-1"
                rows={4}
              />
            </div>
            <div className="flex justify-end space-x-2">
              <Button
                variant="outline"
                onClick={() => {
                  setRejectionDialogOpen(false);
                  setRejectionReason("");
                  setSelectedPartId(null);
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={confirmRejectPart}
                disabled={!rejectionReason.trim() || rejectPartMutation.isPending}
                className="bg-red-600 hover:bg-red-700"
              >
                {rejectPartMutation.isPending ? "Rejecting..." : "Reject Part"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}