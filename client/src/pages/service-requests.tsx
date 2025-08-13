import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, Eye, Send, Image, Download, FileText, AlertTriangle, Users } from "lucide-react";
import { StatsCard } from "@/components/common/stats-card";
import { NewRequestModal } from "@/components/service-requests/new-request-modal";
import { RequestTable } from "@/components/service-requests/request-table";
import { ClipboardList, Clock, Wrench, CheckCircle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { getStoredToken } from "@/lib/auth";
import { useMemo } from "react";
// import { useAuth } from "@/hooks/useAuth";

export default function ServiceRequests() {
  const [showNewModal, setShowNewModal] = useState(false);
  const [showJobCardModal, setShowJobCardModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showReassignModal, setShowReassignModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [selectedTechnicians, setSelectedTechnicians] = useState<string[]>([]);
  const [selectedJobCard, setSelectedJobCard] = useState<any>(null);
  const [jobCardMode, setJobCardMode] = useState<'view' | 'edit' | 'create'>('view');
  const [filters, setFilters] = useState({
    search: "",
    status: "all",
    type: "all",
    dateRange: "",
  });

  // Handle URL parameters for filtering
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const statusParam = urlParams.get('status');
    if (statusParam && statusParam !== 'all') {
      setFilters(prev => ({ ...prev, status: statusParam }));
    }
  }, []);

  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  // Get user from localStorage for role checking
  const getUserRole = () => {
    try {
      const token = getStoredToken();
      if (!token) return null;
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.role;
    } catch {
      return null;
    }
  };
  const userRole = getUserRole();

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
        // Clean up the object URL after a delay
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

  const { data: requests = [], isLoading } = useQuery({
    queryKey: ["/api/service-requests"],
    refetchInterval: 30000, // Auto-refresh every 30 seconds
    refetchIntervalInBackground: true
  });

  const { data: stats } = useQuery({
    queryKey: ["/api/dashboard/stats"],
    refetchInterval: 30000, // Auto-refresh every 30 seconds
    refetchIntervalInBackground: true
  });

  // Delete service request mutation
  const deleteServiceRequestMutation = useMutation({
    mutationFn: async (requestId: string) => {
      return await apiRequest('DELETE', `/api/service-requests/${requestId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/service-requests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      toast({
        title: "Success",
        description: "Service request deleted successfully",
      });
      setShowDeleteModal(false);
      setSelectedRequest(null);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete service request",
        variant: "destructive",
      });
    }
  });

  const { data: users = [] } = useQuery({
    queryKey: ["/api/users"],
  });

  // Filter technicians from users (fallback for regular user list)
  const technicians = users.filter((user: any) => user.role === 'technician');

  // Enhanced technicians data for assignment - fetch when reassignment modal is open
  const { data: enhancedTechnicians = [] } = useQuery({
    queryKey: ["/api/users/technicians-for-assignment", selectedRequest?.type],
    queryFn: () => {
      const serviceType = selectedRequest?.type || 'mechanical_repair';
      return fetch(`/api/users/technicians-for-assignment?serviceType=${serviceType}`, {
        headers: {
          'Authorization': `Bearer ${getStoredToken()}`
        }
      }).then(res => res.json());
    },
    enabled: showReassignModal && !!selectedRequest,
  });

  const { data: inventory = [] } = useQuery({
    queryKey: ["/api/inventory"],
  });

  // Fetch all job cards to map to service requests
  const { data: allJobCards = [] } = useQuery({
    queryKey: ['/api/job-cards'],
  });

  // Create a map of job cards by service request ID
  const jobCardsData = useMemo(() => {
    return (allJobCards as any[]).reduce((map, jobCard) => {
      map[jobCard.serviceRequestId] = jobCard;
      return map;
    }, {});
  }, [allJobCards]);

  const { data: selectedRequestMedia = [] } = useQuery({
    queryKey: ["/api/service-requests", selectedRequest?.id, "media"],
    enabled: !!selectedRequest?.id,
  });



  // Get work logs for selected request
  const { data: workLogs = [] } = useQuery({
    queryKey: ["/api/technician-logs/request", selectedRequest?.id],
    enabled: !!selectedRequest?.id,
  });



  const updateRequestMutation = useMutation({
    mutationFn: async (request: any) => {
      return apiRequest("PATCH", `/api/service-requests/${request.id}`, request);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/service-requests"] });
      toast({
        title: "Success",
        description: "Service request updated successfully",
      });
      setShowEditModal(false);
      setSelectedRequest(null);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update service request",
        variant: "destructive",
      });
    },
  });

  const sendForApprovalMutation = useMutation({
    mutationFn: async (requestId: string) => {
      return apiRequest("PATCH", `/api/service-requests/${requestId}/send-for-approval`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/service-requests"] });
      toast({
        title: "Success",
        description: "Request sent for manufacturer approval",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send request for approval",
        variant: "destructive",
      });
    },
  });

  // Get job card for selected request
  const { data: jobCardData } = useQuery({
    queryKey: ["/api/job-cards/by-request", selectedRequest?.id],
    enabled: !!selectedRequest?.id,
  });

  // Handler functions
  const handleViewJobCard = async (request: any) => {
    setSelectedRequest(request);
    
    // Check if job card exists for this request
    try {
      const response = await fetch(`/api/job-cards/by-request/${request.id}`, {
        headers: {
          'Authorization': `Bearer ${getStoredToken()}`
        }
      });
      
      if (response.ok) {
        const jobCard = await response.json();
        setSelectedJobCard(jobCard);
        setJobCardMode('view');
        setShowJobCardModal(true);
      } else {
        // For completed/cancelled requests, show error if no job card
        if (request.status === 'completed' || request.status === 'cancelled') {
          toast({
            title: "Error",
            description: "No job card found for this request",
            variant: "destructive",
          });
          return;
        }
        // For other statuses, create new job card
        createJobCardMutation.mutate(request.id);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load job card",
        variant: "destructive",
      });
    }
  };

  const handleEdit = (request: any) => {
    setSelectedRequest(request);
    setShowEditModal(true);
  };



  const handleSendForApproval = (request: any) => {
    sendForApprovalMutation.mutate(request.id);
  };

  // Handle delete request
  const handleDelete = (request: any) => {
    setSelectedRequest(request);
    setShowDeleteModal(true);
  };

  // Confirm delete
  const confirmDelete = () => {
    if (selectedRequest) {
      deleteServiceRequestMutation.mutate(selectedRequest.id);
    }
  };

  // Handle reassign technicians
  const handleReassignTechnicians = (request: any) => {
    setSelectedRequest(request);
    // Parse current assigned technicians
    let currentTechnicians = [];
    try {
      currentTechnicians = JSON.parse(request.assignedTechnicians || "[]");
    } catch (e) {
      if (request.assignedTechnicianId) {
        currentTechnicians = [request.assignedTechnicianId];
      }
    }
    setSelectedTechnicians(currentTechnicians);
    setShowReassignModal(true);
  };

  // Reassign technicians mutation
  const reassignTechniciansMutation = useMutation({
    mutationFn: async (data: { requestId: string; technicianIds: string[] }) => {
      return await apiRequest('PATCH', `/api/service-requests/${data.requestId}/reassign-technicians`, {
        technicianIds: data.technicianIds
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/service-requests"] });
      toast({
        title: "Success",
        description: "Technicians reassigned successfully",
      });
      setShowReassignModal(false);
      setSelectedRequest(null);
      setSelectedTechnicians([]);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to reassign technicians",
        variant: "destructive",
      });
    }
  });

  const handleConfirmReassign = () => {
    if (selectedRequest) {
      reassignTechniciansMutation.mutate({
        requestId: selectedRequest.id,
        technicianIds: selectedTechnicians
      });
    }
  };

  const createJobCardMutation = useMutation({
    mutationFn: async (jobCardData: any) => {
      return apiRequest("POST", `/api/job-cards`, jobCardData);
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/job-cards"] });
      queryClient.invalidateQueries({ queryKey: ["/api/service-requests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      
      // Force refresh the current data
      setTimeout(() => {
        queryClient.refetchQueries({ queryKey: ["/api/service-requests"] });
      }, 500);
      
      setShowJobCardModal(false);
      toast({
        title: "Success", 
        description: `Job card ${data.jobCardNumber || ''} created successfully`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create job card",
        variant: "destructive",
      });
    },
  });

  const updateJobCardMutation = useMutation({
    mutationFn: async (jobCardData: any) => {
      return apiRequest("PATCH", `/api/job-cards/${jobCardData.id}`, jobCardData);
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/job-cards"] });
      queryClient.invalidateQueries({ queryKey: ["/api/service-requests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      
      // Force refresh the current data
      setTimeout(() => {
        queryClient.refetchQueries({ queryKey: ["/api/service-requests"] });
      }, 500);
      
      setShowJobCardModal(false);
      toast({
        title: "Success", 
        description: `Job card ${data.jobCardNumber || ''} updated successfully`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update job card",
        variant: "destructive",
      });
    },
  });

  // New handlers for job card actions
  const handleCreateJobCard = (request: any) => {
    setSelectedRequest(request);
    
    // Get current user info
    const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
    
    // Create empty job card data with auto-filled values
    const emptyJobCard = {
      serviceRequestId: request.id,
      issuesReported: request.description || '',
      workInstructions: '',
      estimatedHours: null,
      meterReading: request.meterReading || request.kmsDriven || null,
      serviceType: request.type || request.serviceType || 'general',
      preparedBy: currentUser.name || currentUser.username || 'System',
      trackNumber: '',
      fuelTankLevel: '',
      meterSealAvailable: false,
      sideDoorsHandOver: false,
      toolBoxHandOver: false,
      videoTaken: false,
      cutterBarSection: '',
      feederBoxSection: '',
      threshingSection: '',
      sieveBoxAndAugers: '',
      grainTankAndAugers: '',
      chassisSection: '',
      engineSection: '',
      bodyParts: '',
      otherComplaints: '',
      partsUsage: '[]'
    };
    setSelectedJobCard(emptyJobCard);
    setJobCardMode('create');
    setShowJobCardModal(true);
  };

  const handleEditJobCard = async (request: any) => {
    setSelectedRequest(request);
    
    try {
      const response = await fetch(`/api/job-cards/by-request/${request.id}`, {
        headers: {
          'Authorization': `Bearer ${getStoredToken()}`
        }
      });
      
      if (response.ok) {
        const jobCard = await response.json();
        setSelectedJobCard(jobCard);
        setJobCardMode('edit');
        setShowJobCardModal(true);
      } else {
        // If no job card exists, create one
        handleCreateJobCard(request);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load job card",
        variant: "destructive",
      });
    }
  };

  const handlePrintJobCard = async (request: any) => {
    try {
      const response = await fetch(`/api/job-cards/by-request/${request.id}`, {
        headers: {
          'Authorization': `Bearer ${getStoredToken()}`
        }
      });
      
      if (response.ok) {
        const jobCard = await response.json();
        // Open print window with job card data
        const printWindow = window.open('', '_blank');
        if (printWindow) {
          const parts = jobCard.partsUsage ? JSON.parse(jobCard.partsUsage) : [];
          const partsTable = parts.length > 0 ? `
            <div class="section">
              <h3>Parts Used</h3>
              <table>
                <tr><th>Part Number</th><th>Part Name</th><th>Quantity</th><th>Notes</th></tr>
                ${parts.map((part: any) => `
                  <tr>
                    <td>${part.partNumber || ''}</td>
                    <td>${part.partName || ''}</td>
                    <td>${part.quantity || 0}</td>
                    <td>${part.notes || ''}</td>
                  </tr>
                `).join('')}
              </table>
            </div>
          ` : '';

          printWindow.document.write(`
            <html>
              <head>
                <title>Job Card - ${jobCard.jobCardNumber}</title>
                <style>
                  body { font-family: Arial, sans-serif; margin: 20px; }
                  .header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #000; padding-bottom: 10px; }
                  .section { margin-bottom: 20px; }
                  .label { font-weight: bold; }
                  table { width: 100%; border-collapse: collapse; margin-top: 10px; }
                  th, td { border: 1px solid #ccc; padding: 8px; text-align: left; }
                  th { background-color: #f5f5f5; font-weight: bold; }
                  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
                  .checkbox { display: inline-block; margin-right: 15px; }
                </style>
              </head>
              <body>
                <div class="header">
                  <h1>JOB CARD</h1>
                  <h2>${jobCard.jobCardNumber}</h2>
                  <p>Date: ${new Date(jobCard.createdAt).toLocaleDateString()}</p>
                </div>
                
                <div class="section">
                  <h3>Service Request Details</h3>
                  <div class="grid">
                    <div>
                      <p><span class="label">Ticket Number:</span> ${request.ticketNumber}</p>
                      <p><span class="label">Customer:</span> ${request.customerName}</p>
                      <p><span class="label">Chassis Number:</span> ${request.chassisNumber}</p>
                      <p><span class="label">Current Location:</span> ${request.currentLocation || 'N/A'}</p>
                    </div>
                    <div>
                      <p><span class="label">Status:</span> ${jobCard.status}</p>
                      <p><span class="label">Priority:</span> ${request.priority || 'Normal'}</p>
                      <p><span class="label">Request Type:</span> ${request.type || 'N/A'}</p>
                      <p><span class="label">Prepared By:</span> ${jobCard.supervisorName || 'System'}</p>
                    </div>
                  </div>
                </div>

                <div class="section">
                  <h3>Job Sheet Details</h3>
                  <div class="grid">
                    <div>
                      <p><span class="label">Meter Reading:</span> ${jobCard.meterReading || 'N/A'}</p>
                      <p><span class="label">Track Number:</span> ${jobCard.trackNumber || 'N/A'}</p>
                    </div>
                    <div>
                      <p><span class="label">Fuel Tank Level:</span> ${jobCard.fuelTankLevel || 'N/A'}</p>
                      <p><span class="label">Estimated Hours:</span> ${jobCard.estimatedHours || 'N/A'}</p>
                    </div>
                  </div>
                  <div style="margin-top: 15px;">
                    <span class="checkbox">☑ Meter Seal Available: ${jobCard.meterSealAvailable ? 'Yes' : 'No'}</span>
                    <span class="checkbox">☑ Side Doors Hand Over: ${jobCard.sideDoorsHandOver ? 'Yes' : 'No'}</span>
                    <span class="checkbox">☑ Tool Box Hand Over: ${jobCard.toolBoxHandOver ? 'Yes' : 'No'}</span>
                    <span class="checkbox">☑ Video Taken: ${jobCard.videoTaken ? 'Yes' : 'No'}</span>
                  </div>
                </div>

                <div class="section">
                  <h3>Issues Reported & Work Instructions</h3>
                  <p style="border: 1px solid #ccc; padding: 10px; min-height: 50px;">${jobCard.issuesReported || 'None specified'}</p>
                  ${jobCard.workInstructions ? `<p style="border: 1px solid #ccc; padding: 10px; margin-top: 10px; min-height: 50px;"><strong>Work Instructions:</strong><br>${jobCard.workInstructions}</p>` : ''}
                </div>

                ${partsTable}

                ${jobCard.technicianName ? `
                <div class="section">
                  <p><span class="label">Assigned Technician:</span> ${jobCard.technicianName}</p>
                </div>
                ` : ''}

                <div style="margin-top: 40px; text-align: center; font-size: 12px; color: #666;">
                  <p>This document was generated on ${new Date().toLocaleString()}</p>
                </div>
                
                <script>window.print(); window.close();</script>
              </body>
            </html>
          `);
        }
      } else {
        toast({
          title: "Error",
          description: "No job card found for this request",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to print job card",
        variant: "destructive",
      });
    }
  };



  // Filter requests based on current filters
  const filteredRequests = (requests as any[]).filter((request: any) => {
    if (filters.search && !request.ticketNumber.toLowerCase().includes(filters.search.toLowerCase()) &&
        !request.customerName?.toLowerCase().includes(filters.search.toLowerCase()) &&
        !request.chassisNumber?.toLowerCase().includes(filters.search.toLowerCase())) {
      return false;
    }
    if (filters.status && filters.status !== "all" && request.status !== filters.status) {
      return false;
    }
    if (filters.type && filters.type !== "all" && request.type !== filters.type) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Service Requests</h2>
          <p className="text-slate-600 mt-1">Manage and track all service requests across your operations</p>
        </div>
        <Button onClick={() => setShowNewModal(true)}>
          <Plus className="h-4 w-4 mr-2" />
          New Request
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatsCard
          title="Total Requests"
          value={(stats as any)?.totalRequests || 0}
          icon={ClipboardList}
          iconColor="bg-blue-100 text-blue-600"
        />
        <StatsCard
          title="Pending"
          value={(stats as any)?.pendingRequests || 0}
          icon={Clock}
          iconColor="bg-amber-100 text-amber-600"
          valueColor="text-amber-600"
        />
        <StatsCard
          title="In Progress"
          value={(stats as any)?.inProgressRequests || 0}
          icon={Wrench}
          iconColor="bg-blue-100 text-blue-600"
          valueColor="text-blue-600"
        />
        <StatsCard
          title="Completed"
          value={(stats as any)?.completedRequests || 0}
          icon={CheckCircle}
          iconColor="bg-green-100 text-green-600"
          valueColor="text-green-600"
        />
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="search">Search</Label>
              <div className="relative">
                <Input
                  id="search"
                  placeholder="Ticket #, Chassis #, Customer..."
                  value={filters.search}
                  onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                  className="pl-10"
                />
                <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              </div>
            </div>
            <div>
              <Label htmlFor="status">Status</Label>
              <Select value={filters.status} onValueChange={(value) => setFilters(prev => ({ ...prev, status: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="type">Request Type</Label>
              <Select value={filters.type} onValueChange={(value) => setFilters(prev => ({ ...prev, type: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="oil_change">Oil Change</SelectItem>
                  <SelectItem value="breakdown">Breakdown</SelectItem>
                  <SelectItem value="warranty_claim">Warranty Claim</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="date">Date Range</Label>
              <Input
                id="date"
                type="date"
                value={filters.dateRange}
                onChange={(e) => setFilters(prev => ({ ...prev, dateRange: e.target.value }))}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Requests Table */}
      <RequestTable 
        requests={filteredRequests} 
        isLoading={isLoading}
        onViewJobCard={handleViewJobCard}
        onEdit={handleEdit}
        onSendForApproval={handleSendForApproval}
        onCreateJobCard={handleCreateJobCard}
        onEditJobCard={handleEditJobCard}
        onPrintJobCard={handlePrintJobCard}
        onDelete={handleDelete}
        onReassignTechnicians={handleReassignTechnicians}
        jobCardsData={jobCardsData}
        userRole={userRole}
        technicians={technicians}
      />

      {/* New Request Modal */}
      <NewRequestModal 
        isOpen={showNewModal} 
        onClose={() => setShowNewModal(false)} 
      />

      {/* Job Card Modal */}
      <Dialog open={showJobCardModal} onOpenChange={setShowJobCardModal}>
        <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Job Card Details</DialogTitle>
            <DialogDescription>
              {jobCardMode === 'create' ? 'Create a new job card for the service request' : 
               jobCardMode === 'edit' ? 'Edit job card details and assignments' : 
               'View job card information and service details'}
            </DialogDescription>
          </DialogHeader>
          {selectedJobCard && selectedRequest && (
            <div className="space-y-6">
              {/* Job Card Header */}
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="font-semibold">Date Created</Label>
                    <p>{new Date().toLocaleDateString()}</p>
                  </div>
                  <div>
                    <Label className="font-semibold">Prepared By</Label>
                    <p>{JSON.parse(localStorage.getItem('user') || '{}').name || JSON.parse(localStorage.getItem('user') || '{}').username || 'Current User'}</p>
                  </div>
                </div>
              </div>

              {/* Service Request Details - Editable */}
              <div>
                <h3 className="text-lg font-semibold mb-3">Service Request Details</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="font-semibold">Customer Name</Label>
                    <p>{selectedRequest.customerName}</p>
                  </div>
                  <div>
                    <Label className="font-semibold">Chassis Number</Label>
                    <p className="font-mono text-sm">{selectedRequest.chassisNumber}</p>
                  </div>
                  <div>
                    <Label className="font-semibold">Current Location</Label>
                    <p>{selectedRequest.currentLocation || 'Not specified'}</p>
                  </div>
                  <div>
                    <Label className="font-semibold">Warranty Status</Label>
                    <p>{selectedRequest.warrantyStatus || 'Not specified'}</p>
                  </div>
                </div>
                <div className="mt-4">
                  <Label className="font-semibold">Problem Description</Label>
                  <p className="mt-1 text-sm bg-gray-50 p-3 rounded min-h-[60px]">{selectedRequest.description || 'No description provided'}</p>
                </div>
              </div>

              {/* Technician Assignment */}
              <div>
                <h3 className="text-lg font-semibold mb-3">Technician Assignment</h3>
                <div className="flex items-center space-x-4">
                  <div className="flex-1">
                    <Label htmlFor="technician">Assign/Change Technician</Label>
                    {jobCardMode === 'view' ? (
                      <p>{selectedJobCard.technicianName || 'Not Assigned'}</p>
                    ) : (
                      <Select 
                        value={selectedJobCard.assignedTechnicianId || ''} 
                        onValueChange={(value) => {
                          const selectedTech = (users as any[]).find(u => u.id === value);
                          setSelectedJobCard(prev => ({ 
                            ...prev, 
                            assignedTechnicianId: value,
                            technicianName: selectedTech ? selectedTech.fullName || selectedTech.name : ''
                          }));
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select Technician" />
                        </SelectTrigger>
                        <SelectContent>
                          {(users as any[]).filter(u => u.role === 'technician').map((tech: any) => (
                            <SelectItem key={tech.id} value={tech.id}>
                              {tech.fullName || tech.name} ({tech.username})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                </div>
              </div>

              {/* Work Instructions */}
              <div>
                <h3 className="text-lg font-semibold mb-3">Work Instructions</h3>
                {jobCardMode === 'view' ? (
                  <p className="p-3 border rounded-md bg-gray-50 min-h-[100px]">
                    {selectedJobCard.workInstructions || 'No work instructions provided'}
                  </p>
                ) : (
                  <textarea
                    className="w-full p-3 border rounded-md"
                    rows={4}
                    placeholder="Add specific work instructions for the technician..."
                    value={selectedJobCard.workInstructions || ''}
                    onChange={(e) => {
                      setSelectedJobCard(prev => ({ ...prev, workInstructions: e.target.value }));
                    }}
                  />
                )}
              </div>

              {/* Job Sheet Details */}
              <div>
                <h3 className="text-lg font-semibold mb-3">Job Sheet Details</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="meterReading">Meter Reading</Label>
                    {jobCardMode === 'view' ? (
                      <p>{selectedJobCard?.meterReading || selectedRequest?.meterReading || selectedRequest?.kmsDriven || 'N/A'}</p>
                    ) : (
                      <Input
                        id="meterReading"
                        type="number"
                        value={selectedJobCard?.meterReading || selectedRequest?.meterReading || selectedRequest?.kmsDriven || ''}
                        onChange={(e) => {
                          const value = parseInt(e.target.value) || null;
                          setSelectedJobCard(prev => ({ ...prev, meterReading: value }));
                        }}
                        placeholder="Auto-filled from request"
                        className="bg-blue-50"
                      />
                    )}
                  </div>
                  <div>
                    <Label htmlFor="trackNumber">Track Number</Label>
                    <Input
                      id="trackNumber"
                      value={selectedJobCard.trackNumber || ''}
                      onChange={(e) => setSelectedJobCard(prev => ({ ...prev, trackNumber: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="fuelTankLevel">Fuel Tank Level (X/10)</Label>
                    <Input
                      id="fuelTankLevel"
                      placeholder="e.g., 7/10"
                      value={selectedJobCard.fuelTankLevel || ''}
                      onChange={(e) => setSelectedJobCard(prev => ({ ...prev, fuelTankLevel: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="estimatedHours">Estimated Hours</Label>
                    <Input
                      id="estimatedHours"
                      type="number"
                      value={selectedJobCard.estimatedHours || ''}
                      onChange={(e) => setSelectedJobCard(prev => ({ ...prev, estimatedHours: parseInt(e.target.value) || null }))}
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="meterSealAvailable"
                      checked={selectedJobCard.meterSealAvailable || false}
                      onChange={(e) => setSelectedJobCard(prev => ({ ...prev, meterSealAvailable: e.target.checked }))}
                    />
                    <Label htmlFor="meterSealAvailable">Meter Seal Available</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="sideDoorsHandOver"
                      checked={selectedJobCard.sideDoorsHandOver || false}
                      onChange={(e) => setSelectedJobCard(prev => ({ ...prev, sideDoorsHandOver: e.target.checked }))}
                    />
                    <Label htmlFor="sideDoorsHandOver">Side Doors Hand Over</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="toolBoxHandOver"
                      checked={selectedJobCard.toolBoxHandOver || false}
                      onChange={(e) => setSelectedJobCard(prev => ({ ...prev, toolBoxHandOver: e.target.checked }))}
                    />
                    <Label htmlFor="toolBoxHandOver">Tool Box Hand Over</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="videoTaken"
                      checked={selectedJobCard.videoTaken || false}
                      onChange={(e) => setSelectedJobCard(prev => ({ ...prev, videoTaken: e.target.checked }))}
                    />
                    <Label htmlFor="videoTaken">Video Taken</Label>
                  </div>
                </div>
              </div>

              {/* Complaint Sections */}
              <div>
                <h3 className="text-lg font-semibold mb-3">Complaint Sections</h3>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { key: 'cutterBarSection', label: 'Cutter Bar Section', rows: 1 },
                    { key: 'feederBoxSection', label: 'Feeder Box Section', rows: 1 },
                    { key: 'threshingSection', label: 'Threshing Section', rows: 1 },
                    { key: 'sieveBoxAndAugers', label: 'Sieve Box and Augers', rows: 1 },
                    { key: 'grainTankAndAugers', label: 'Grain Tank and Augers', rows: 1 },
                    { key: 'chassisSection', label: 'Chassis Section', rows: 1 },
                    { key: 'engineSection', label: 'Engine Section', rows: 1 },
                    { key: 'bodyParts', label: 'Body Parts', rows: 1 },
                    { key: 'otherComplaints', label: 'Other Complaints', rows: 4 }
                  ].map(({ key, label, rows }) => (
                    <div key={key} className={rows === 1 ? 'col-span-1' : 'col-span-2'}>
                      <Label htmlFor={key}>{label}</Label>
                      {jobCardMode === 'view' ? (
                        <p className="p-2 border rounded-md bg-gray-50 min-h-[40px]">
                          {selectedJobCard[key] || 'No issues reported'}
                        </p>
                      ) : (
                        <Textarea
                          id={key}
                          placeholder={`Describe any issues with ${label.toLowerCase()}...`}
                          value={selectedJobCard[key] || ''}
                          onChange={(e) => setSelectedJobCard(prev => ({ ...prev, [key]: e.target.value }))}
                          rows={rows}
                          className={rows === 1 ? 'min-h-[38px] resize-none' : ''}
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Parts Usage Section */}
              <div>
                <h3 className="text-lg font-semibold mb-3">Parts Usage</h3>
                <div className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <Label className="font-semibold">Parts Used During Service</Label>
                    {jobCardMode !== 'view' && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          // Add new part entry
                          const currentParts = selectedJobCard.partsUsage ? JSON.parse(selectedJobCard.partsUsage) : [];
                          const newPart = {
                            id: Date.now().toString(),
                            inventoryId: '',
                            partNumber: '',
                            partName: '',
                            quantity: 1,
                            notes: ''
                          };
                          setSelectedJobCard(prev => ({ 
                            ...prev, 
                            partsUsage: JSON.stringify([...currentParts, newPart])
                          }));
                        }}
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        Add Part
                      </Button>
                    )}
                  </div>
                  
                  {(() => {
                    const parts = selectedJobCard.partsUsage ? JSON.parse(selectedJobCard.partsUsage) : [];
                    if (parts.length === 0) {
                      return <p className="text-sm text-slate-500">No parts added yet</p>;
                    }
                    
                    return (
                      <div className="space-y-3">
                        {parts.map((part: any, index: number) => (
                          <div key={part.id || index} className="border rounded p-3 bg-slate-50">
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                              <div>
                                <Label>Part Number</Label>
                                {jobCardMode === 'view' ? (
                                  <p>{part.partNumber || 'N/A'}</p>
                                ) : (
                                  <Input
                                    value={part.partNumber || ''}
                                    onChange={(e) => {
                                      const updatedParts = [...parts];
                                      updatedParts[index] = { ...part, partNumber: e.target.value };
                                      setSelectedJobCard(prev => ({ 
                                        ...prev, 
                                        partsUsage: JSON.stringify(updatedParts)
                                      }));
                                    }}
                                    placeholder="Part number"
                                    readOnly={!!part.inventoryId}
                                  />
                                )}
                              </div>
                              <div>
                                <Label>Part Name</Label>
                                {jobCardMode === 'view' ? (
                                  <p>{part.partName || 'N/A'}</p>
                                ) : (
                                  <Select
                                    value={part.inventoryId || ''}
                                    onValueChange={(value) => {
                                      const selectedPart = (inventory as any[]).find(p => p.id === value);
                                      const updatedParts = [...parts];
                                      updatedParts[index] = { 
                                        ...part, 
                                        inventoryId: value,
                                        partNumber: selectedPart?.partNumber || '',
                                        partName: selectedPart?.partName || ''
                                      };
                                      setSelectedJobCard(prev => ({ 
                                        ...prev, 
                                        partsUsage: JSON.stringify(updatedParts)
                                      }));
                                    }}
                                  >
                                    <SelectTrigger>
                                      <SelectValue placeholder="Select part" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {(inventory as any[]).map((item: any) => (
                                        <SelectItem key={item.id} value={item.id}>
                                          {item.partName} ({item.partNumber})
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                )}
                              </div>
                              <div>
                                <Label>Quantity</Label>
                                {jobCardMode === 'view' ? (
                                  <p>{part.quantity || 1}</p>
                                ) : (
                                  <Input
                                    type="number"
                                    value={part.quantity || 1}
                                    onChange={(e) => {
                                      const updatedParts = [...parts];
                                      updatedParts[index] = { ...part, quantity: parseInt(e.target.value) || 1 };
                                      setSelectedJobCard(prev => ({ 
                                        ...prev, 
                                        partsUsage: JSON.stringify(updatedParts)
                                      }));
                                    }}
                                    min="1"
                                  />
                                )}
                              </div>
                              <div>
                                <Label>Actions</Label>
                                <div className="flex items-center justify-start">
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                      const updatedParts = parts.filter((_: any, i: number) => i !== index);
                                      setSelectedJobCard(prev => ({ 
                                        ...prev, 
                                        partsUsage: JSON.stringify(updatedParts)
                                      }));
                                    }}
                                    className="px-3"
                                  >
                                    Remove
                                  </Button>
                                </div>
                              </div>
                            </div>
                            <div className="mt-2">
                              <Label>Notes</Label>
                              {jobCardMode === 'view' ? (
                                <p className="p-2 border rounded-md bg-gray-50 min-h-[38px]">
                                  {part.notes || 'No notes'}
                                </p>
                              ) : (
                                <Input
                                  value={part.notes || ''}
                                  onChange={(e) => {
                                    const updatedParts = [...parts];
                                    updatedParts[index] = { ...part, notes: e.target.value };
                                    setSelectedJobCard(prev => ({ 
                                      ...prev, 
                                      partsUsage: JSON.stringify(updatedParts)
                                    }));
                                  }}
                                  placeholder="Additional notes for this part..."
                                />
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              </div>
              
              {/* Media Upload Section */}
              {jobCardMode !== 'view' && (
                <div>
                  <h3 className="text-lg font-semibold mb-3">Upload Media</h3>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
                    <div className="text-center">
                      <input
                        type="file"
                        id="jobCardMedia"
                        multiple
                        accept="image/*,video/*"
                        className="hidden"
                        onChange={(e) => {
                          const files = Array.from(e.target.files || []);
                          if (files.length > 0) {
                            // Handle file upload here
                            toast({
                              title: "Files Selected",
                              description: `${files.length} file(s) selected for upload`,
                            });
                          }
                        }}
                      />
                      <label
                        htmlFor="jobCardMedia"
                        className="cursor-pointer flex flex-col items-center"
                      >
                        <Image className="h-12 w-12 text-gray-400 mb-2" />
                        <p className="text-sm text-gray-600 mb-1">
                          Click to upload photos or videos
                        </p>
                        <p className="text-xs text-gray-400">
                          PNG, JPG, MP4 up to 10MB each
                        </p>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex justify-end space-x-2 pt-4 border-t">
                <Button 
                  variant="outline" 
                  onClick={() => setShowJobCardModal(false)}
                >
                  Close
                </Button>
                {jobCardMode !== 'view' && (
                  <Button 
                    onClick={() => {
                      // First update service request data if needed
                      if (selectedRequest && (jobCardMode === 'create' || jobCardMode === 'edit')) {
                        updateRequestMutation.mutate(selectedRequest);
                      }
                      
                      // Then handle job card with status update
                      if (jobCardMode === 'create') {
                        const jobCardData = {
                          ...selectedJobCard,
                          // Auto-fill meter reading from service request
                          meterReading: selectedRequest?.meterReading || selectedRequest?.kmsDriven || null,
                          serviceType: selectedRequest?.type || selectedRequest?.serviceType || 'general'
                        };
                        createJobCardMutation.mutate(jobCardData);
                      } else {
                        updateJobCardMutation.mutate(selectedJobCard);
                      }
                    }}
                    disabled={createJobCardMutation.isPending || updateJobCardMutation.isPending}
                  >
                    {jobCardMode === 'create' ? 'Create Job Card' : 'Save Changes'}
                  </Button>
                )}
              </div>
              
              {/* Media Section */}
              {selectedRequestMedia && (selectedRequestMedia as any[]).length > 0 && (
                <div>
                  <Label className="font-semibold">Uploaded Media</Label>
                  <div className="mt-2 grid grid-cols-2 md:grid-cols-3 gap-2">
                    {(selectedRequestMedia as any[]).map((media: any, index: number) => (
                      <div key={media.id} className="border rounded-lg p-2">
                        <div className="flex items-center space-x-2">
                          <Image className="h-4 w-4 text-blue-500" />
                          <span className="text-sm truncate">{media.fileName}</span>
                        </div>
                        <div className="flex space-x-1 mt-2">
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="text-xs"
                            onClick={() => handleViewMedia(media.id)}
                          >
                            <Eye className="h-3 w-3 mr-1" />
                            View
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="text-xs"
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
              )}

              {selectedRequestMedia && (selectedRequestMedia as any[]).length === 0 && (
                <div>
                  <Label className="font-semibold">Uploaded Media</Label>
                  <p className="text-sm text-slate-500 mt-1">No media files uploaded</p>
                </div>
              )}
              
              {/* Work Logs Section */}
              {workLogs && (workLogs as any[]).length > 0 && (
                <div>
                  <Label className="font-semibold">Work Logs</Label>
                  <div className="mt-2 space-y-3">
                    {(workLogs as any[]).map((log: any) => (
                      <div key={log.id} className="border rounded-lg p-3 bg-slate-50">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-slate-900">
                            {log.technicianName || 'Unknown Technician'}
                          </span>
                          <div className="flex items-center text-sm text-slate-500">
                            <Clock className="h-3 w-3 mr-1" />
                            {Math.round(log.timeSpent / 60 * 10) / 10}h
                          </div>
                        </div>
                        <p className="text-sm text-slate-700 mb-1">{log.workDescription}</p>
                        {log.partsUsed && (
                          <p className="text-xs text-slate-500">Parts used: {log.partsUsed}</p>
                        )}
                        <p className="text-xs text-slate-400 mt-2">
                          {new Date(log.createdAt).toLocaleString()}
                        </p>
                      </div>
                    ))}
                    <div className="text-sm text-slate-600 bg-blue-50 p-2 rounded">
                      <strong>Total Time Spent: </strong>
                      {Math.round((workLogs as any[]).reduce((total: number, log: any) => total + log.timeSpent, 0) / 60 * 10) / 10} hours
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>



      {/* Edit Request Modal */}
      <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Edit Service Request</DialogTitle>
          </DialogHeader>
          {selectedRequest && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Customer Name</Label>
                  <Input 
                    value={selectedRequest.customerName || ''}
                    onChange={(e) => setSelectedRequest({...selectedRequest, customerName: e.target.value})}
                  />
                </div>
                <div>
                  <Label>Chassis Number</Label>
                  <Input 
                    value={selectedRequest.chassisNumber || ''}
                    onChange={(e) => setSelectedRequest({...selectedRequest, chassisNumber: e.target.value})}
                  />
                </div>
                <div>
                  <Label>Request Type</Label>
                  <Select 
                    value={selectedRequest.type || ''} 
                    onValueChange={(value) => setSelectedRequest({...selectedRequest, type: value})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="oil_change">Oil Change</SelectItem>
                      <SelectItem value="breakdown">Breakdown</SelectItem>
                      <SelectItem value="warranty_claim">Warranty Claim</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Priority</Label>
                  <Select 
                    value={selectedRequest.priority || ''} 
                    onValueChange={(value) => setSelectedRequest({...selectedRequest, priority: value})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="normal">Normal</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Current Location</Label>
                  <Input 
                    value={selectedRequest.currentLocation || ''}
                    onChange={(e) => setSelectedRequest({...selectedRequest, currentLocation: e.target.value})}
                  />
                </div>
                <div>
                  <Label>Status</Label>
                  <Select 
                    value={selectedRequest.status || ''} 
                    onValueChange={(value) => setSelectedRequest({...selectedRequest, status: value})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="assigned">Assigned</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="awaiting_parts">Awaiting Parts</SelectItem>
                      <SelectItem value="pending_manufacturer_approval">Pending Manufacturer Approval</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label>Description</Label>
                <Textarea 
                  value={selectedRequest.description || ''}
                  onChange={(e) => setSelectedRequest({...selectedRequest, description: e.target.value})}
                  rows={3}
                />
              </div>
              <div>
                <Label>Alternate Phone</Label>
                <Input 
                  value={selectedRequest.alternatePhone || ''}
                  onChange={(e) => setSelectedRequest({...selectedRequest, alternatePhone: e.target.value})}
                />
              </div>
              <div className="flex space-x-2 pt-4">
                <Button 
                  variant="outline" 
                  onClick={() => setShowEditModal(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button 
                  onClick={() => updateRequestMutation.mutate(selectedRequest)}
                  disabled={updateRequestMutation.isPending}
                  className="flex-1"
                >
                  {updateRequestMutation.isPending ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="h-5 w-5" />
              Delete Service Request
            </DialogTitle>
            <DialogDescription>
              This action cannot be undone. This will permanently delete the service request and all associated data including:
            </DialogDescription>
          </DialogHeader>
          {selectedRequest && (
            <div className="space-y-4">
              <div className="bg-red-50 border border-red-200 rounded-md p-4">
                <div className="space-y-2 text-sm">
                  <p><span className="font-semibold">Ticket:</span> {selectedRequest.ticketNumber}</p>
                  <p><span className="font-semibold">Customer:</span> {selectedRequest.customerName}</p>
                  <p><span className="font-semibold">Chassis:</span> {selectedRequest.chassisNumber}</p>
                </div>
              </div>
              
              <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
                <p className="text-sm text-yellow-800">
                  <strong>Warning:</strong> This will also delete:
                </p>
                <ul className="text-sm text-yellow-700 mt-1 ml-4 list-disc">
                  <li>Associated job cards</li>
                  <li>Technician logs</li>
                  <li>Parts usage records</li>
                  <li>Media attachments</li>
                </ul>
              </div>
              
              <div className="flex space-x-2 pt-4">
                <Button 
                  variant="outline" 
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1"
                  disabled={deleteServiceRequestMutation.isPending}
                >
                  Cancel
                </Button>
                <Button 
                  variant="destructive"
                  onClick={confirmDelete}
                  disabled={deleteServiceRequestMutation.isPending}
                  className="flex-1"
                  data-testid="confirm-delete-service-request"
                >
                  {deleteServiceRequestMutation.isPending ? "Deleting..." : "Delete Request"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Reassign Technicians Modal */}
      <Dialog open={showReassignModal} onOpenChange={setShowReassignModal}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Reassign Technicians
            </DialogTitle>
            <DialogDescription>
              Select technicians to work on this service request. Multiple technicians can be assigned to work together.
            </DialogDescription>
          </DialogHeader>
          {selectedRequest && (
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                <div className="space-y-2 text-sm">
                  <p><span className="font-semibold">Ticket:</span> {selectedRequest.ticketNumber}</p>
                  <p><span className="font-semibold">Customer:</span> {selectedRequest.customerName}</p>
                  <p><span className="font-semibold">Status:</span> {selectedRequest.status}</p>
                </div>
              </div>
              
              <div>
                <div className="flex items-center justify-between">
                  <Label className="text-base font-semibold">Available Technicians</Label>
                  {enhancedTechnicians.length > 0 && (
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                      Smart Assignment
                    </span>
                  )}
                </div>
                <div className="mt-2 space-y-3 max-h-80 overflow-y-auto">
                  {(enhancedTechnicians.length > 0 ? enhancedTechnicians : technicians).map((technician: any) => (
                    <div key={technician.id} className={`border rounded-lg p-3 transition-colors ${
                      selectedTechnicians.includes(technician.id) ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                    } ${technician.isOverloaded ? 'bg-red-50 border-red-200' : technician.isHeavyLoad ? 'bg-yellow-50 border-yellow-200' : ''}`}>
                      <div className="flex items-start space-x-3">
                        <input
                          type="checkbox"
                          id={`tech-${technician.id}`}
                          checked={selectedTechnicians.includes(technician.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedTechnicians([...selectedTechnicians, technician.id]);
                            } else {
                              setSelectedTechnicians(selectedTechnicians.filter(id => id !== technician.id));
                            }
                          }}
                          className="h-4 w-4 mt-1"
                        />
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <label htmlFor={`tech-${technician.id}`} className="font-medium cursor-pointer">
                              {technician.fullName || technician.username}
                            </label>
                            <div className="flex items-center space-x-2">
                              {/* Workload indicator */}
                              {technician.activeAssignments !== undefined && (
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                  technician.isOverloaded 
                                    ? 'bg-red-100 text-red-800' 
                                    : technician.isHeavyLoad
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : technician.activeAssignments === 0
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-blue-100 text-blue-800'
                                }`}>
                                  {technician.activeAssignments} active
                                </span>
                              )}
                              {/* Skill match indicator */}
                              {technician.hasRelevantSkills && (
                                <span className="px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                                  ⭐ Skilled
                                </span>
                              )}
                            </div>
                          </div>
                          
                          {/* Workload warnings */}
                          {technician.isOverloaded && (
                            <div className="mt-1 text-xs text-red-600 font-medium">
                              ⚠️ Warning: This technician has too many active assignments
                            </div>
                          )}
                          {technician.isHeavyLoad && !technician.isOverloaded && (
                            <div className="mt-1 text-xs text-yellow-600 font-medium">
                              ⚠️ Note: This technician has moderate workload
                            </div>
                          )}
                          
                          {/* Skills display */}
                          {technician.skills && technician.skills.length > 0 && (
                            <div className="mt-2">
                              <div className="text-xs text-gray-600 mb-1">Skills:</div>
                              <div className="flex flex-wrap gap-1">
                                {technician.skills.slice(0, 4).map((skill: any, index: number) => (
                                  <span 
                                    key={index} 
                                    className={`px-2 py-0.5 rounded text-xs ${
                                      skill.isRelevant 
                                        ? skill.level === 'expert' 
                                          ? 'bg-green-100 text-green-800 font-medium'
                                          : 'bg-blue-100 text-blue-800'
                                        : 'bg-gray-100 text-gray-600'
                                    }`}
                                  >
                                    {skill.skill}: {skill.level}
                                  </span>
                                ))}
                                {technician.skills.length > 4 && (
                                  <span className="px-2 py-0.5 rounded text-xs bg-gray-100 text-gray-600">
                                    +{technician.skills.length - 4} more
                                  </span>
                                )}
                              </div>
                            </div>
                          )}
                          
                          {/* Contact info */}
                          {technician.email && (
                            <div className="mt-1 text-xs text-gray-500">
                              {technician.email}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  {(enhancedTechnicians.length === 0 && technicians.length === 0) && (
                    <p className="text-gray-500 text-sm">No technicians available</p>
                  )}
                </div>
              </div>
              
              <div className="flex space-x-2 pt-4">
                <Button 
                  variant="outline" 
                  onClick={() => setShowReassignModal(false)}
                  className="flex-1"
                  disabled={reassignTechniciansMutation.isPending}
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleConfirmReassign}
                  disabled={reassignTechniciansMutation.isPending}
                  className="flex-1"
                  data-testid="confirm-reassign-technicians"
                >
                  {reassignTechniciansMutation.isPending ? "Reassigning..." : `Assign ${selectedTechnicians.length} Technician${selectedTechnicians.length !== 1 ? 's' : ''}`}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
