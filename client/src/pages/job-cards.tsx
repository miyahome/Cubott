import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, FileText, Wrench, Clock, CheckCircle, User, AlertCircle, Printer, Edit, X } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ComprehensiveJobCardPrint } from "@/components/job-cards/comprehensive-job-card-print";

interface JobCard {
  id: string;
  jobCardNumber: string;
  serviceRequestId: string;
  ticketNumber: string;
  customerName: string;
  customerPhone?: string;
  customerVillage?: string;
  vehicleModel: string;
  chassisNumber?: string;
  engineNumber?: string;
  batteryNumber?: string;
  hp?: string;
  lastServiceDate?: string;
  meterReading?: number;
  serviceType?: string;
  maintenanceType?: string;
  issuesReported: string[] | string; // Can be array or JSON string
  estimatedHours: number;
  status: string;
  assignedTechnicianId: string;
  technicianName: string;
  createdAt: string;
  canCloseTicket: boolean;
  partsUsageCount: number;
  approvedPartsCount: number;
  collectedPartsCount: number;
  // Job card specific fields
  trackNumber?: string;
  meterSealAvailable?: boolean;
  fuelTankLevel?: string;
  sideDoorsHandOver?: boolean;
  toolBoxHandOver?: boolean;
  videoTaken?: boolean;
  cutterBarSection?: string;
  feederBoxSection?: string;
  threshingSection?: string;
  sieveBoxAndAugers?: string;
  grainTankAndAugers?: string;
  chassisSection?: string;
  engineSection?: string;
  bodyParts?: string;
  otherComplaints?: string;
  partsUsage?: string | any[];
  supervisorName?: string;
}

export default function JobCards() {
  const { toast } = useToast();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showCloseDialog, setShowCloseDialog] = useState(false);
  const [showPrintDialog, setShowPrintDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [selectedJobCard, setSelectedJobCard] = useState<JobCard | null>(null);
  const [editJobCard, setEditJobCard] = useState<any>({});
  const [newJobCard, setNewJobCard] = useState({
    serviceRequestId: "",
    issuesReported: [""],
    estimatedHours: 2,
    assignedTechnicianId: "",
    partsUsage: [] as any[],
    // Auto-fetched from service request
    meterReading: 0,
    // Job sheet fields
    trackNumber: "",
    meterSealAvailable: false,
    fuelTankLevel: "",
    sideDoorsHandOver: false,
    toolBoxHandOver: false,
    videoTaken: false,
    // Complaint sections
    cutterBarSection: "",
    feederBoxSection: "",
    threshingSection: "",
    sieveBoxAndAugers: "",
    grainTankAndAugers: "",
    chassisSection: "",
    engineSection: "",
    bodyParts: "",
    otherComplaints: ""
  });

  // Get all job cards for supervisor
  const { data: jobCards = [], isLoading } = useQuery({
    queryKey: ["/api/job-cards"],
  });

  // Get non-completed service requests for dropdown selection
  const { data: allServiceRequests = [] } = useQuery({
    queryKey: ["/api/service-requests"],
  });
  
  const serviceRequests = (allServiceRequests as any[]).filter((req: any) => 
    req.status !== 'completed' && req.status !== 'cancelled'
  );

  // Get available technicians
  const { data: technicians = [] } = useQuery({
    queryKey: ["/api/users/technicians"],
  }) as { data: any[] };

  // Get inventory for parts dropdown
  const { data: inventory = [] } = useQuery({
    queryKey: ["/api/inventory"],
  }) as { data: any[] };

  // Parts usage functions
  const addPart = () => {
    const newPart = { partNumber: "", partName: "", quantity: 1 };
    setNewJobCard({
      ...newJobCard, 
      partsUsage: [...newJobCard.partsUsage, newPart]
    });
  };

  const updatePart = (index: number, field: string, value: any) => {
    const updatedParts = [...newJobCard.partsUsage];
    updatedParts[index] = { ...updatedParts[index], [field]: value };
    if (field === 'partNumber') {
      const selectedPart = inventory.find((part: any) => part.partNumber === value);
      if (selectedPart) {
        updatedParts[index].partName = selectedPart.partName;
      }
    }
    setNewJobCard({ ...newJobCard, partsUsage: updatedParts });
  };

  const removePart = (index: number) => {
    const updatedParts = newJobCard.partsUsage.filter((_: any, i: number) => i !== index);
    setNewJobCard({ ...newJobCard, partsUsage: updatedParts });
  };

  // Edit parts functions
  const addEditPart = () => {
    const newPart = { partNumber: "", partName: "", quantity: 1 };
    let currentParts = [];
    try {
      currentParts = Array.isArray(editJobCard.partsUsage) 
        ? editJobCard.partsUsage 
        : (editJobCard.partsUsage ? JSON.parse(editJobCard.partsUsage) : []);
    } catch (error) {
      console.warn('Error parsing partsUsage in addEditPart:', error);
      currentParts = [];
    }
    setEditJobCard({
      ...editJobCard, 
      partsUsage: [...currentParts, newPart]
    });
  };

  const updateEditPart = (index: number, field: string, value: any) => {
    let currentParts = [];
    try {
      currentParts = Array.isArray(editJobCard.partsUsage) 
        ? editJobCard.partsUsage 
        : (editJobCard.partsUsage ? JSON.parse(editJobCard.partsUsage) : []);
    } catch (error) {
      console.warn('Error parsing partsUsage in updateEditPart:', error);
      currentParts = [];
    }
    const updatedParts = [...currentParts];
    updatedParts[index] = { ...updatedParts[index], [field]: value };
    if (field === 'partNumber') {
      const selectedPart = inventory.find((part: any) => part.partNumber === value);
      if (selectedPart) {
        updatedParts[index].partName = selectedPart.partName;
      }
    }
    setEditJobCard({ ...editJobCard, partsUsage: updatedParts });
  };

  const removeEditPart = (index: number) => {
    let currentParts = [];
    try {
      currentParts = Array.isArray(editJobCard.partsUsage) 
        ? editJobCard.partsUsage 
        : (editJobCard.partsUsage ? JSON.parse(editJobCard.partsUsage) : []);
    } catch (error) {
      console.warn('Error parsing partsUsage in removeEditPart:', error);
      currentParts = [];
    }
    const updatedParts = currentParts.filter((_: any, i: number) => i !== index);
    setEditJobCard({ ...editJobCard, partsUsage: updatedParts });
  };

  const createJobCardMutation = useMutation({
    mutationFn: (jobCardData: any) => {
      console.log("Creating job card with data:", jobCardData);
      return apiRequest("POST", "/api/job-cards", jobCardData);
    },
    onSuccess: async (response) => {
      const data = await response.json();
      console.log("Job card created successfully:", data);
      queryClient.invalidateQueries({ queryKey: ["/api/job-cards"] });
      setShowCreateDialog(false);
      setNewJobCard({
        serviceRequestId: "",
        issuesReported: [""],
        estimatedHours: 2,
        assignedTechnicianId: "",
        partsUsage: [],
        // Auto-fetched from service request
        meterReading: 0,
        // Job sheet fields
        trackNumber: "",
        meterSealAvailable: false,
        fuelTankLevel: "",
        sideDoorsHandOver: false,
        toolBoxHandOver: false,
        videoTaken: false,
        // Complaint sections
        cutterBarSection: "",
        feederBoxSection: "",
        threshingSection: "",
        sieveBoxAndAugers: "",
        grainTankAndAugers: "",
        chassisSection: "",
        engineSection: "",
        bodyParts: "",
        otherComplaints: ""
      });
      toast({ title: "Job card created successfully" });
    },
    onError: (error: any) => {
      console.error("Failed to create job card:", error);
      toast({ 
        title: "Failed to create job card", 
        description: error.message || "Unknown error occurred",
        variant: "destructive" 
      });
    },
  });

  const closeTicketMutation = useMutation({
    mutationFn: (jobCardId: string) => apiRequest("PATCH", `/api/job-cards/${jobCardId}/close`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/job-cards"] });
      setShowCloseDialog(false);
      setSelectedJobCard(null);
      toast({ title: "Service ticket closed successfully" });
    },
    onError: (error: any) => {
      toast({ 
        title: "Cannot close ticket", 
        description: error.message || "Complete audit trail required for all parts",
        variant: "destructive" 
      });
    },
  });

  // Edit functions
  const openEditDialog = (jobCard: JobCard) => {
    let parsedIssues = [""];
    try {
      if (typeof jobCard.issuesReported === 'string') {
        if (jobCard.issuesReported.startsWith('[')) {
          parsedIssues = JSON.parse(jobCard.issuesReported);
        } else {
          parsedIssues = [jobCard.issuesReported];
        }
      } else {
        parsedIssues = jobCard.issuesReported || [""];
      }
    } catch (error) {
      console.warn('Error parsing issuesReported:', error);
      parsedIssues = typeof jobCard.issuesReported === 'string' ? [jobCard.issuesReported] : [""];
    }
    
    setEditJobCard({
      ...jobCard,
      issuesReported: parsedIssues
    });
    setShowEditDialog(true);
  };

  const updateEditIssue = (index: number, value: string) => {
    const newIssues = [...editJobCard.issuesReported];
    newIssues[index] = value;
    setEditJobCard({...editJobCard, issuesReported: newIssues});
  };

  const addEditIssue = () => {
    setEditJobCard({
      ...editJobCard,
      issuesReported: [...editJobCard.issuesReported, ""]
    });
  };

  const removeEditIssue = (index: number) => {
    const newIssues = editJobCard.issuesReported.filter((_: any, i: number) => i !== index);
    setEditJobCard({...editJobCard, issuesReported: newIssues});
  };

  const updateJobCardMutation = useMutation({
    mutationFn: (data: any) => apiRequest("PATCH", `/api/job-cards/${data.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/job-cards"] });
      setShowEditDialog(false);
      toast({ title: "Job card updated successfully" });
    },
    onError: (error: any) => {
      toast({ 
        title: "Failed to update job card", 
        description: error.message || "Unknown error occurred",
        variant: "destructive" 
      });
    },
  });

  const handleUpdateJobCard = () => {
    const { createdAt, updatedAt, canCloseTicket, partsUsageCount, approvedPartsCount, collectedPartsCount, supervisorName, ...updateData } = editJobCard;
    updateJobCardMutation.mutate({
      ...updateData,
      issuesReported: Array.isArray(editJobCard.issuesReported) 
        ? editJobCard.issuesReported.filter((issue: string) => issue.trim() !== "")
        : editJobCard.issuesReported,
      partsUsage: Array.isArray(editJobCard.partsUsage) ? editJobCard.partsUsage : []
    });
  };

  // Handle service request selection and auto-fetch data
  const handleServiceRequestSelect = (serviceRequestId: string) => {
    const selectedSR = serviceRequests.find((sr: any) => sr.id === serviceRequestId);
    if (selectedSR) {
      console.log('Selected service request:', selectedSR);
      console.log('Meter reading:', selectedSR.meterReading);
      console.log('KMS driven:', selectedSR.kmsDriven);
      const meterValue = selectedSR.meterReading || selectedSR.kmsDriven || 0;
      console.log('Final meter value:', meterValue);
      
      setNewJobCard({
        ...newJobCard,
        serviceRequestId,
        // Auto-fetch data from service request
        issuesReported: selectedSR.description ? [selectedSR.description] : [""],
        // Meter reading from service request (meterReading or kmsDriven as fallback)
        meterReading: meterValue,
        partsUsage: [],
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "created": return "bg-blue-100 text-blue-800";
      case "in_progress": return "bg-yellow-100 text-yellow-800";
      case "parts_requested": return "bg-orange-100 text-orange-800";
      case "awaiting_approval": return "bg-purple-100 text-purple-800";
      case "completed": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const addIssue = () => {
    setNewJobCard({
      ...newJobCard,
      issuesReported: [...newJobCard.issuesReported, ""]
    });
  };

  const updateIssue = (index: number, value: string) => {
    const updated = [...newJobCard.issuesReported];
    updated[index] = value;
    setNewJobCard({
      ...newJobCard,
      issuesReported: updated
    });
  };

  const removeIssue = (index: number) => {
    if (newJobCard.issuesReported.length > 1) {
      const updated = newJobCard.issuesReported.filter((_, i) => i !== index);
      setNewJobCard({
        ...newJobCard,
        issuesReported: updated
      });
    }
  };

  const handleCreateJobCard = () => {
    if (!newJobCard.serviceRequestId || !newJobCard.assignedTechnicianId || newJobCard.issuesReported.some(issue => !issue.trim())) {
      toast({ title: "Please fill all required fields", variant: "destructive" });
      return;
    }

    createJobCardMutation.mutate({
      ...newJobCard,
      issuesReported: newJobCard.issuesReported.filter(issue => issue.trim()),
      partsUsage: newJobCard.partsUsage || []
    });
  };

  const handleCloseTicket = (jobCard: JobCard) => {
    setSelectedJobCard(jobCard);
    setShowCloseDialog(true);
  };

  const handlePrintJobCard = (jobCard: JobCard) => {
    setSelectedJobCard(jobCard);
    setShowPrintDialog(true);
  };

  const confirmCloseTicket = () => {
    if (selectedJobCard) {
      closeTicketMutation.mutate(selectedJobCard.id);
    }
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-64">Loading job cards...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Job Card Management</h2>
          <p className="text-slate-600 mt-1">Create job cards when vehicles arrive and manage technician assignments</p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Create Job Card
        </Button>
      </div>

      {/* Job Cards Grid */}
      <div className="grid grid-cols-1 gap-6">
        {(jobCards as JobCard[]).length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center text-slate-500">
              No job cards created yet. Create a job card when a vehicle arrives for service.
            </CardContent>
          </Card>
        ) : (
          (jobCards as JobCard[]).map((jobCard: JobCard) => (
            <Card key={jobCard.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-slate-900">{jobCard.ticketNumber}</h3>
                      <Badge className={getStatusColor(jobCard.status)}>
                        {jobCard.status.replace(/_/g, ' ').toUpperCase()}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-slate-600 mb-4">
                      <div>
                        <span className="font-medium">Ticket:</span> {jobCard.ticketNumber}
                      </div>
                      <div>
                        <span className="font-medium">Customer:</span> {jobCard.customerName}
                      </div>
                      <div>
                        <span className="font-medium">Vehicle:</span> {jobCard.vehicleModel}
                      </div>
                      <div>
                        <span className="font-medium">Technician:</span> {jobCard.technicianName}
                      </div>
                    </div>
                    
                    {/* Issues Reported */}
                    <div className="mb-4">
                      <h4 className="font-medium text-slate-900 mb-2">Issues Reported:</h4>
                      <ul className="list-disc list-inside text-sm text-slate-600 space-y-1">
                        {(() => {
                          let issues = [];
                          try {
                            issues = typeof jobCard.issuesReported === 'string' 
                              ? (jobCard.issuesReported.startsWith('[') ? JSON.parse(jobCard.issuesReported) : [jobCard.issuesReported])
                              : jobCard.issuesReported || [];
                          } catch (error) {
                            console.warn('Error parsing issuesReported in display:', error);
                            issues = typeof jobCard.issuesReported === 'string' ? [jobCard.issuesReported] : [];
                          }
                          return issues;
                        })().map((issue: string, index: number) => (
                          <li key={index}>{issue}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Parts Audit Status */}
                    <div className="bg-slate-50 p-3 rounded-lg">
                      <h4 className="font-medium text-slate-900 mb-2">Parts Audit Status:</h4>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="font-medium">Parts Used:</span> {jobCard.partsUsageCount}
                        </div>
                        <div>
                          <span className="font-medium">Approved:</span> {jobCard.approvedPartsCount}
                        </div>
                        <div>
                          <span className="font-medium">Collected:</span> {jobCard.collectedPartsCount}
                        </div>
                      </div>
                      {!jobCard.canCloseTicket && jobCard.partsUsageCount > 0 && (
                        <div className="flex items-center mt-2 text-amber-600">
                          <AlertCircle className="h-4 w-4 mr-1" />
                          <span className="text-sm">Complete audit trail required before closing ticket</span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex space-x-2">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => openEditDialog(jobCard)}
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handlePrintJobCard(jobCard)}
                    >
                      <Printer className="h-4 w-4 mr-1" />
                      Print
                    </Button>
                    {jobCard.status === "completed" && jobCard.canCloseTicket && (
                      <Button 
                        onClick={() => handleCloseTicket(jobCard)}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Close Ticket
                      </Button>
                    )}
                    {jobCard.status === "completed" && !jobCard.canCloseTicket && (
                      <Button 
                        variant="outline" 
                        disabled
                        className="text-amber-600 border-amber-600"
                      >
                        <Clock className="h-4 w-4 mr-1" />
                        Awaiting Audit
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Create Job Card Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Job Card</DialogTitle>
          </DialogHeader>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column - Basic Information */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg border-b pb-2">Basic Information</h3>
              
              {/* Service Request Selection */}
              <div>
                <label className="block text-sm font-medium mb-2">Select Service Request</label>
                <Select 
                  value={newJobCard.serviceRequestId} 
                  onValueChange={handleServiceRequestSelect}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a service request..." />
                  </SelectTrigger>
                  <SelectContent>
                    {serviceRequests.map((request: any) => (
                      <SelectItem key={request.id} value={request.id}>
                        {request.ticketNumber} - {request.customerName} ({request.chassisNumber})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Technician Assignment */}
              <div>
                <label className="block text-sm font-medium mb-2">Assign Technician</label>
                <Select 
                  value={newJobCard.assignedTechnicianId} 
                  onValueChange={(value) => setNewJobCard({...newJobCard, assignedTechnicianId: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a technician..." />
                  </SelectTrigger>
                  <SelectContent>
                    {technicians.map((tech: any) => (
                      <SelectItem key={tech.id} value={tech.id}>
                        {tech.fullName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Estimated Hours */}
              <div>
                <label className="block text-sm font-medium mb-2">Estimated Hours</label>
                <Input
                  type="number"
                  value={newJobCard.estimatedHours}
                  onChange={(e) => setNewJobCard({...newJobCard, estimatedHours: parseInt(e.target.value) || 0})}
                  min="1"
                  max="24"
                />
              </div>

              {/* Meter Reading - Auto-fetched from Service Request */}
              {newJobCard.serviceRequestId && (
                <div>
                  <label className="block text-sm font-medium mb-2">Meter Reading (from SR)</label>
                  <Input
                    type="number"
                    value={newJobCard.meterReading}
                    onChange={(e) => setNewJobCard({...newJobCard, meterReading: parseInt(e.target.value) || 0})}
                    placeholder="Auto-filled from kilometers driven"
                    className="bg-slate-50"
                  />
                  <p className="text-xs text-slate-500 mt-1">Auto-filled from Service Request kilometers driven</p>
                </div>
              )}

              {/* Machine Details */}
              <h3 className="font-semibold text-lg border-b pb-2 pt-4">Machine Details</h3>
              
              <div>
                <label className="block text-sm font-medium mb-2">Track Number</label>
                <Input
                  value={newJobCard.trackNumber}
                  onChange={(e) => setNewJobCard({...newJobCard, trackNumber: e.target.value})}
                  placeholder="Enter track number"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Fuel Tank Level (X/10)</label>
                <Input
                  value={newJobCard.fuelTankLevel}
                  onChange={(e) => setNewJobCard({...newJobCard, fuelTankLevel: e.target.value})}
                  placeholder="e.g., 7/10"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium">Machine Handover Checklist</label>
                <div className="space-y-2">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={newJobCard.meterSealAvailable}
                      onChange={(e) => setNewJobCard({...newJobCard, meterSealAvailable: e.target.checked})}
                      className="mr-2"
                    />
                    Meter Seal Available
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={newJobCard.sideDoorsHandOver}
                      onChange={(e) => setNewJobCard({...newJobCard, sideDoorsHandOver: e.target.checked})}
                      className="mr-2"
                    />
                    Side Doors Hand Over
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={newJobCard.toolBoxHandOver}
                      onChange={(e) => setNewJobCard({...newJobCard, toolBoxHandOver: e.target.checked})}
                      className="mr-2"
                    />
                    Tool Box Hand Over
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={newJobCard.videoTaken}
                      onChange={(e) => setNewJobCard({...newJobCard, videoTaken: e.target.checked})}
                      className="mr-2"
                    />
                    Video Taken
                  </label>
                </div>
              </div>
            </div>

            {/* Right Column - Issues and Complaints */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg border-b pb-2">Issues Reported</h3>
              
              {/* General Issues Reported */}
              <div>
                <label className="block text-sm font-medium mb-2">General Issues</label>
                {newJobCard.issuesReported.map((issue, index) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <Input
                      value={issue}
                      onChange={(e) => updateIssue(index, e.target.value)}
                      placeholder="Describe the issue..."
                      className="flex-1"
                    />
                    {newJobCard.issuesReported.length > 1 && (
                      <Button 
                        type="button" 
                        variant="outline" 
                        size="sm"
                        onClick={() => removeIssue(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm" 
                  onClick={addIssue}
                  className="mt-2"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Issue
                </Button>
              </div>

              {/* Specific Complaint Sections */}
              <h3 className="font-semibold text-lg border-b pb-2 pt-4">Complaints by Section</h3>
              
              <div className="grid grid-cols-1 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Cutter Bar Section</label>
                  <Input
                    value={newJobCard.cutterBarSection}
                    onChange={(e) => setNewJobCard({...newJobCard, cutterBarSection: e.target.value})}
                    placeholder="Issues with cutter bar..."
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Feeder Box Section</label>
                  <Input
                    value={newJobCard.feederBoxSection}
                    onChange={(e) => setNewJobCard({...newJobCard, feederBoxSection: e.target.value})}
                    placeholder="Issues with feeder box..."
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Threshing Section</label>
                  <Input
                    value={newJobCard.threshingSection}
                    onChange={(e) => setNewJobCard({...newJobCard, threshingSection: e.target.value})}
                    placeholder="Issues with threshing..."
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Sieve Box and Augers</label>
                  <Input
                    value={newJobCard.sieveBoxAndAugers}
                    onChange={(e) => setNewJobCard({...newJobCard, sieveBoxAndAugers: e.target.value})}
                    placeholder="Issues with sieve box..."
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Grain Tank and Augers</label>
                  <Input
                    value={newJobCard.grainTankAndAugers}
                    onChange={(e) => setNewJobCard({...newJobCard, grainTankAndAugers: e.target.value})}
                    placeholder="Issues with grain tank..."
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Chassis Section</label>
                  <Input
                    value={newJobCard.chassisSection}
                    onChange={(e) => setNewJobCard({...newJobCard, chassisSection: e.target.value})}
                    placeholder="Issues with chassis..."
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Engine Section</label>
                  <Input
                    value={newJobCard.engineSection}
                    onChange={(e) => setNewJobCard({...newJobCard, engineSection: e.target.value})}
                    placeholder="Issues with engine..."
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Body Parts</label>
                  <Input
                    value={newJobCard.bodyParts}
                    onChange={(e) => setNewJobCard({...newJobCard, bodyParts: e.target.value})}
                    placeholder="Issues with body parts..."
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Other Complaints</label>
                  <textarea
                    className="w-full p-2 border rounded-md resize-none"
                    rows={3}
                    value={newJobCard.otherComplaints}
                    onChange={(e) => setNewJobCard({...newJobCard, otherComplaints: e.target.value})}
                    placeholder="Any other complaints or observations..."
                  />
                </div>
              </div>

              {/* Parts Usage Section */}
              <div className="col-span-2">
                <h3 className="font-semibold text-lg border-b pb-2 pt-4">Parts Usage</h3>
                
                {newJobCard.partsUsage.map((part: any, index: number) => (
                  <div key={index} className="grid grid-cols-4 gap-2 mb-2 p-3 border rounded-lg">
                    <div>
                      <label className="block text-sm font-medium mb-1">Part Number</label>
                      <Select 
                        value={part.partNumber} 
                        onValueChange={(value) => updatePart(index, 'partNumber', value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select part" />
                        </SelectTrigger>
                        <SelectContent>
                          {(inventory as any[]).map((invPart: any) => (
                            <SelectItem key={invPart.id} value={invPart.partNumber}>
                              {invPart.partNumber} - {invPart.partName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium mb-1">Part Name</label>
                      <Input 
                        value={part.partName} 
                        onChange={(e) => updatePart(index, 'partName', e.target.value)}
                        placeholder="Part name"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium mb-1">Quantity</label>
                      <Input 
                        type="number" 
                        value={part.quantity} 
                        onChange={(e) => updatePart(index, 'quantity', parseInt(e.target.value) || 1)}
                        min="1"
                      />
                    </div>
                    
                    <div className="flex items-end">
                      <Button 
                        type="button" 
                        variant="outline" 
                        size="sm" 
                        onClick={() => removePart(index)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
                
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={addPart}
                  className="mt-2"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Part
                </Button>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-6 border-t mt-6">
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleCreateJobCard}
              disabled={createJobCardMutation.isPending}
            >
              {createJobCardMutation.isPending ? "Creating..." : "Create Job Card"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Close Ticket Confirmation Dialog */}
      <Dialog open={showCloseDialog} onOpenChange={setShowCloseDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Close Service Ticket</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {selectedJobCard && (
              <div>
                <p className="text-slate-600 mb-4">
                  Are you sure you want to close ticket <strong>{selectedJobCard.ticketNumber}</strong>?
                </p>
                <div className="bg-green-50 p-3 rounded-lg">
                  <div className="flex items-center text-green-700">
                    <CheckCircle className="h-4 w-4 mr-2" />
                    <span className="font-medium">Complete audit trail verified</span>
                  </div>
                  <p className="text-sm text-green-600 mt-1">
                    All parts used have been tracked through manufacturer approval and warehouse distribution.
                  </p>
                </div>
              </div>
            )}
            <div className="flex space-x-2 pt-4">
              <Button onClick={confirmCloseTicket} disabled={closeTicketMutation.isPending}>
                {closeTicketMutation.isPending ? "Closing..." : "Close Ticket"}
              </Button>
              <Button variant="outline" onClick={() => setShowCloseDialog(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Print Job Card Dialog */}
      <Dialog open={showPrintDialog} onOpenChange={setShowPrintDialog}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Print Job Card</DialogTitle>
          </DialogHeader>
          {selectedJobCard && (
            <>

              <ComprehensiveJobCardPrint jobCard={{
                ...selectedJobCard,
                issuesReported: typeof selectedJobCard.issuesReported === 'string' ? selectedJobCard.issuesReported : JSON.stringify(selectedJobCard.issuesReported),
                partsUsage: typeof selectedJobCard.partsUsage === 'string' ? selectedJobCard.partsUsage : JSON.stringify(selectedJobCard.partsUsage || []),
                supervisorName: selectedJobCard.supervisorName
              }} />
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Job Card Dialog - New Feature */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Job Card - {editJobCard.ticketNumber}</DialogTitle>
          </DialogHeader>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column - Basic Information */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg border-b pb-2">Basic Information</h3>
              
              {/* Technician Assignment */}
              <div>
                <label className="block text-sm font-medium mb-2">Assign Technician</label>
                <Select 
                  value={editJobCard.assignedTechnicianId} 
                  onValueChange={(value) => setEditJobCard({...editJobCard, assignedTechnicianId: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a technician..." />
                  </SelectTrigger>
                  <SelectContent>
                    {technicians.map((tech: any) => (
                      <SelectItem key={tech.id} value={tech.id}>
                        {tech.fullName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Estimated Hours */}
              <div>
                <label className="block text-sm font-medium mb-2">Estimated Hours</label>
                <Input
                  type="number"
                  value={editJobCard.estimatedHours}
                  onChange={(e) => setEditJobCard({...editJobCard, estimatedHours: parseInt(e.target.value) || 0})}
                  min="1"
                  max="24"
                />
              </div>

              {/* Machine Details */}
              <h3 className="font-semibold text-lg border-b pb-2 pt-4">Machine Details</h3>
              
              <div>
                <label className="block text-sm font-medium mb-2">Track Number</label>
                <Input
                  value={editJobCard.trackNumber || ""}
                  onChange={(e) => setEditJobCard({...editJobCard, trackNumber: e.target.value})}
                  placeholder="Enter track number"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Fuel Tank Level (X/10)</label>
                <Input
                  value={editJobCard.fuelTankLevel || ""}
                  onChange={(e) => setEditJobCard({...editJobCard, fuelTankLevel: e.target.value})}
                  placeholder="e.g., 7/10"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium">Machine Handover Checklist</label>
                <div className="space-y-2">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={editJobCard.meterSealAvailable || false}
                      onChange={(e) => setEditJobCard({...editJobCard, meterSealAvailable: e.target.checked})}
                      className="mr-2"
                    />
                    Meter Seal Available
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={editJobCard.sideDoorsHandOver || false}
                      onChange={(e) => setEditJobCard({...editJobCard, sideDoorsHandOver: e.target.checked})}
                      className="mr-2"
                    />
                    Side Doors Hand Over
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={editJobCard.toolBoxHandOver || false}
                      onChange={(e) => setEditJobCard({...editJobCard, toolBoxHandOver: e.target.checked})}
                      className="mr-2"
                    />
                    Tool Box Hand Over
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={editJobCard.videoTaken || false}
                      onChange={(e) => setEditJobCard({...editJobCard, videoTaken: e.target.checked})}
                      className="mr-2"
                    />
                    Video Taken
                  </label>
                </div>
              </div>
            </div>

            {/* Right Column - Issues and Complaints */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg border-b pb-2">Issues Reported</h3>
              
              {/* General Issues Reported */}
              <div>
                <label className="block text-sm font-medium mb-2">General Issues</label>
                {(editJobCard.issuesReported || []).map((issue: any, index: number) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <Input
                      value={issue}
                      onChange={(e) => updateEditIssue(index, e.target.value)}
                      placeholder="Describe the issue..."
                      className="flex-1"
                    />
                    {(editJobCard.issuesReported || []).length > 1 && (
                      <Button 
                        type="button" 
                        variant="outline" 
                        size="sm"
                        onClick={() => removeEditIssue(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm" 
                  onClick={addEditIssue}
                  className="mt-2"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Issue
                </Button>
              </div>

              {/* Specific Complaint Sections */}
              <h3 className="font-semibold text-lg border-b pb-2 pt-4">Complaints by Section</h3>
              
              <div className="grid grid-cols-1 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Cutter Bar Section</label>
                  <Input
                    value={editJobCard.cutterBarSection || ""}
                    onChange={(e) => setEditJobCard({...editJobCard, cutterBarSection: e.target.value})}
                    placeholder="Issues with cutter bar..."
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Feeder Box Section</label>
                  <Input
                    value={editJobCard.feederBoxSection || ""}
                    onChange={(e) => setEditJobCard({...editJobCard, feederBoxSection: e.target.value})}
                    placeholder="Issues with feeder box..."
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Threshing Section</label>
                  <Input
                    value={editJobCard.threshingSection || ""}
                    onChange={(e) => setEditJobCard({...editJobCard, threshingSection: e.target.value})}
                    placeholder="Issues with threshing..."
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Sieve Box and Augers</label>
                  <Input
                    value={editJobCard.sieveBoxAndAugers || ""}
                    onChange={(e) => setEditJobCard({...editJobCard, sieveBoxAndAugers: e.target.value})}
                    placeholder="Issues with sieve box..."
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Grain Tank and Augers</label>
                  <Input
                    value={editJobCard.grainTankAndAugers || ""}
                    onChange={(e) => setEditJobCard({...editJobCard, grainTankAndAugers: e.target.value})}
                    placeholder="Issues with grain tank..."
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Chassis Section</label>
                  <Input
                    value={editJobCard.chassisSection || ""}
                    onChange={(e) => setEditJobCard({...editJobCard, chassisSection: e.target.value})}
                    placeholder="Issues with chassis..."
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Engine Section</label>
                  <Input
                    value={editJobCard.engineSection || ""}
                    onChange={(e) => setEditJobCard({...editJobCard, engineSection: e.target.value})}
                    placeholder="Issues with engine..."
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Body Parts</label>
                  <Input
                    value={editJobCard.bodyParts || ""}
                    onChange={(e) => setEditJobCard({...editJobCard, bodyParts: e.target.value})}
                    placeholder="Issues with body parts..."
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Other Complaints</label>
                  <textarea
                    className="w-full p-2 border rounded-md resize-none"
                    rows={3}
                    value={editJobCard.otherComplaints || ""}
                    onChange={(e) => setEditJobCard({...editJobCard, otherComplaints: e.target.value})}
                    placeholder="Any other complaints or observations..."
                  />
                </div>

                {/* Parts Usage Section for Edit */}
                <div className="col-span-2">
                  <h3 className="font-semibold text-lg border-b pb-2 pt-4">Parts Usage</h3>
                  
                  {(() => {
                    let parts = [];
                    try {
                      parts = Array.isArray(editJobCard.partsUsage) 
                        ? editJobCard.partsUsage 
                        : (editJobCard.partsUsage ? JSON.parse(editJobCard.partsUsage) : []);
                    } catch (error) {
                      console.warn('Error parsing partsUsage in edit display:', error);
                      parts = [];
                    }
                    return parts;
                  })().map((part: any, index: number) => (
                    <div key={index} className="grid grid-cols-4 gap-2 mb-2 p-3 border rounded-lg">
                      <div>
                        <label className="block text-sm font-medium mb-1">Part Number</label>
                        <Select 
                          value={part.partNumber} 
                          onValueChange={(value) => updateEditPart(index, 'partNumber', value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select part" />
                          </SelectTrigger>
                          <SelectContent>
                            {(inventory as any[]).map((invPart: any) => (
                              <SelectItem key={invPart.id} value={invPart.partNumber}>
                                {invPart.partNumber} - {invPart.partName}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium mb-1">Part Name</label>
                        <Input 
                          value={part.partName} 
                          onChange={(e) => updateEditPart(index, 'partName', e.target.value)}
                          placeholder="Part name"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium mb-1">Quantity</label>
                        <Input 
                          type="number" 
                          value={part.quantity} 
                          onChange={(e) => updateEditPart(index, 'quantity', parseInt(e.target.value) || 1)}
                          min="1"
                        />
                      </div>
                      
                      <div className="flex items-end">
                        <Button 
                          type="button" 
                          variant="outline" 
                          size="sm" 
                          onClick={() => removeEditPart(index)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={addEditPart}
                    className="mt-2"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Add Part
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-6 border-t mt-6">
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleUpdateJobCard}
              disabled={updateJobCardMutation.isPending}
            >
              {updateJobCardMutation.isPending ? "Updating..." : "Update Job Card"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}