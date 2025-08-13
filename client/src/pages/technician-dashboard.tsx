import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { User, Phone, MapPin, IdCard, Clock, Wrench, CheckCircle, Calendar, Eye, UserCheck, FileText, Plus } from "lucide-react";
import { StatsCard } from "@/components/common/stats-card";
import { formatDistanceToNow } from "date-fns";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";

export default function TechnicianDashboard() {
  const [selectedProfile, setSelectedProfile] = useState<any>(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [showWorkLogModal, setShowWorkLogModal] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState<any>(null);
  const [workLogEntry, setWorkLogEntry] = useState({
    description: "",
    hoursSpent: "",
    notes: ""
  });
  const { user } = useAuth();
  const { toast } = useToast();

  const { data: assignments = [], isLoading } = useQuery({
    queryKey: ["/api/service-requests/technician"],
  }) as { data: any[], isLoading: boolean };

  const { data: currentTechProfile } = useQuery({
    queryKey: ["/api/users", user?.id],
    enabled: !!user?.id,
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ requestId, status }: { requestId: string; status: string }) =>
      apiRequest("PATCH", `/api/service-requests/${requestId}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/service-requests/technician"] });
      toast({ title: "Status updated successfully" });
    },
    onError: (error: any) => {
      console.error("Status update error:", error);
      toast({ 
        title: "Failed to update status", 
        description: error?.message || "An error occurred",
        variant: "destructive" 
      });
    },
  });

  const createWorkLogMutation = useMutation({
    mutationFn: (logData: any) =>
      apiRequest("POST", "/api/technician-logs", logData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/service-requests/technician"] });
      setShowWorkLogModal(false);
      setSelectedAssignment(null);
      setWorkLogEntry({ description: "", hoursSpent: "", notes: "" });
      toast({ title: "Work log entry added successfully" });
    },
    onError: (error: any) => {
      console.error("Work log error:", error);
      toast({ 
        title: "Failed to add work log", 
        description: error?.message || "An error occurred",
        variant: "destructive" 
      });
    },
  });

  const handleStatusUpdate = (requestId: string, newStatus: string) => {
    updateStatusMutation.mutate({ requestId, status: newStatus });
  };

  const openProfile = () => {
    setSelectedProfile(currentTechProfile);
    setIsProfileModalOpen(true);
  };

  const openWorkLog = (assignment: any) => {
    setSelectedAssignment(assignment);
    setShowWorkLogModal(true);
  };

  const handleWorkLogSubmit = () => {
    if (!workLogEntry.description || !workLogEntry.hoursSpent) {
      toast({ title: "Please fill all required fields", variant: "destructive" });
      return;
    }

    createWorkLogMutation.mutate({
      serviceRequestId: selectedAssignment.id,
      technicianId: user?.id,
      description: workLogEntry.description,
      hoursSpent: parseFloat(workLogEntry.hoursSpent),
      notes: workLogEntry.notes,
      logDate: new Date().toISOString()
    });
  };

  const getInitials = (name: string) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'T';
  };

  const activeAssignments = assignments.filter((a: any) => 
    a.status === 'assigned' || a.status === 'in_progress'
  );

  const completedAssignments = assignments.filter((a: any) => 
    a.status === 'completed'
  );

  const allAssignments = [...activeAssignments, ...completedAssignments];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-slate-200 rounded w-64 mb-2"></div>
          <div className="h-4 bg-slate-200 rounded w-48"></div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => (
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
          <h2 className="text-2xl font-bold text-slate-900">My Assignments</h2>
          <p className="text-slate-600 mt-1">Track and update your assigned service requests</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={openProfile}
            className="gap-2"
          >
            <Eye className="h-4 w-4" />
            View Profile
          </Button>
          <div className="flex items-center space-x-2 bg-green-100 text-green-800 px-4 py-2 rounded-lg">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span className="text-sm font-medium">Available</span>
          </div>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatsCard
          title="Total Assigned"
          value={assignments.length}
          icon={Calendar}
          iconColor="bg-blue-100 text-blue-600"
        />
        <StatsCard
          title="Active Tasks"
          value={activeAssignments.length}
          icon={Clock}
          iconColor="bg-amber-100 text-amber-600"
          valueColor="text-amber-600"
        />
        <StatsCard
          title="In Progress"
          value={assignments.filter((a: any) => a.status === 'in_progress').length}
          icon={Wrench}
          iconColor="bg-orange-100 text-orange-600"
          valueColor="text-orange-600"
        />
        <StatsCard
          title="Completed Today"
          value={assignments.filter((a: any) => a.status === 'completed').length}
          icon={CheckCircle}
          iconColor="bg-green-100 text-green-600"
          valueColor="text-green-600"
        />
      </div>

      {/* Active Assignments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {activeAssignments.length === 0 ? (
          <div className="col-span-2">
            <Card>
              <CardContent className="p-6 text-center">
                <p className="text-slate-600">No active assignments at the moment.</p>
              </CardContent>
            </Card>
          </div>
        ) : (
          activeAssignments.map((assignment: any) => (
            <Card key={assignment.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-slate-900">{assignment.ticketNumber}</h3>
                    <p className="text-sm text-slate-600 capitalize">
                      {assignment.type.replace('_', ' ')}
                    </p>
                  </div>
                  <Badge variant={assignment.status === 'in_progress' ? 'default' : 'secondary'}>
                    {assignment.status === 'in_progress' ? 'In Progress' : 'Scheduled'}
                  </Badge>
                </div>
                
                <div className="space-y-3 mb-4">
                  <div className="flex items-center space-x-3">
                    <User className="h-4 w-4 text-slate-400" />
                    <span className="text-sm text-slate-600">{assignment.customerName || 'N/A'}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Phone className="h-4 w-4 text-slate-400" />
                    <span className="text-sm text-slate-600">{assignment.customerPhone || 'N/A'}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <MapPin className="h-4 w-4 text-slate-400" />
                    <span className="text-sm text-slate-600">{assignment.currentLocation}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <IdCard className="h-4 w-4 text-slate-400" />
                    <span className="text-sm text-slate-600 font-mono">{assignment.chassisNumber || 'N/A'}</span>
                  </div>
                </div>

                <div className="bg-slate-50 rounded-lg p-3 mb-4">
                  <p className="text-sm text-slate-700">{assignment.description}</p>
                </div>

                <div className="flex items-center justify-between">
                  <div className="text-sm text-slate-600">
                    Created: {assignment.createdAt ? formatDistanceToNow(new Date(assignment.createdAt), { addSuffix: true }) : 'N/A'}
                  </div>
                  <div className="flex space-x-2">
                    {assignment.status === 'assigned' && (
                      <Button 
                        size="sm" 
                        onClick={() => handleStatusUpdate(assignment.id, 'in_progress')}
                        disabled={updateStatusMutation.isPending}
                      >
                        Start Work
                      </Button>
                    )}
                    {(assignment.status === 'in_progress' || assignment.status === 'assigned') && (
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => openWorkLog(assignment)}
                      >
                        <FileText className="h-4 w-4 mr-1" />
                        Log Work
                      </Button>
                    )}
                    {assignment.status === 'in_progress' && (
                      <Button 
                        size="sm" 
                        variant="default"
                        onClick={() => handleStatusUpdate(assignment.id, 'completed')}
                        disabled={updateStatusMutation.isPending}
                      >
                        Complete
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Completed Requests Section */}
      {completedAssignments.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Completed Requests</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {completedAssignments.map((assignment: any) => (
              <Card key={assignment.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-slate-900">{assignment.ticketNumber}</h3>
                      <p className="text-sm text-slate-600 capitalize">
                        {assignment.type?.replace('_', ' ')}
                      </p>
                    </div>
                    <Badge variant="secondary" className="bg-green-100 text-green-800">
                      Completed
                    </Badge>
                  </div>
                  
                  <div className="space-y-3 mb-4">
                    <div className="flex items-center space-x-3">
                      <User className="h-4 w-4 text-slate-400" />
                      <span className="text-sm text-slate-600">{assignment.customerName || 'N/A'}</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <IdCard className="h-4 w-4 text-slate-400" />
                      <span className="text-sm text-slate-600">{assignment.chassisNumber || 'N/A'}</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Calendar className="h-4 w-4 text-slate-400" />
                      <span className="text-sm text-slate-600">
                        Completed {formatDistanceToNow(new Date(assignment.completedAt || assignment.updatedAt))} ago
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => openWorkLog(assignment)}
                      className="w-full gap-2"
                    >
                      <Plus className="h-4 w-4" />
                      Add Work Log
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Time Tracking */}
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Time Tracking</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">0</div>
              <div className="text-sm text-slate-600">Hours Today</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">0</div>
              <div className="text-sm text-slate-600">Hours This Week</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-slate-600">0</div>
              <div className="text-sm text-slate-600">Jobs Completed</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Profile Modal */}
      <Dialog open={isProfileModalOpen} onOpenChange={setIsProfileModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Technician Profile</DialogTitle>
          </DialogHeader>
          
          {selectedProfile && (
            <div className="space-y-6">
              <div className="flex items-center space-x-4">
                <Avatar className="w-16 h-16">
                  <AvatarFallback className="bg-primary text-white text-xl">
                    {getInitials(selectedProfile.fullName)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-xl font-semibold">{selectedProfile.fullName}</h3>
                  <p className="text-slate-600">{selectedProfile.email}</p>
                  <Badge className="mt-1 bg-green-100 text-green-800">
                    Active Technician
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Contact Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <Phone className="h-4 w-4 text-slate-400" />
                      <span>{selectedProfile.phone || 'Not provided'}</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <User className="h-4 w-4 text-slate-400" />
                      <span>{selectedProfile.username}</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <UserCheck className="h-4 w-4 text-slate-400" />
                      <span className="capitalize">{selectedProfile.role}</span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Work Statistics</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Total Assignments:</span>
                      <span className="font-semibold">{assignments.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Completed:</span>
                      <span className="font-semibold text-green-600">
                        {assignments.filter((a: any) => a.status === 'completed').length}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">In Progress:</span>
                      <span className="font-semibold text-blue-600">
                        {assignments.filter((a: any) => a.status === 'in_progress').length}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Pending:</span>
                      <span className="font-semibold text-amber-600">
                        {assignments.filter((a: any) => a.status === 'assigned').length}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Work Log Modal */}
      <Dialog open={showWorkLogModal} onOpenChange={setShowWorkLogModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Log Work Entry</DialogTitle>
          </DialogHeader>
          
          {selectedAssignment && (
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Service Request</Label>
                <p className="text-sm text-slate-600">
                  {selectedAssignment.ticketNumber} - {selectedAssignment.customerName}
                </p>
              </div>
              
              <div>
                <Label htmlFor="workDescription">Work Description *</Label>
                <Textarea
                  id="workDescription"
                  placeholder="Describe the work performed..."
                  value={workLogEntry.description}
                  onChange={(e) => setWorkLogEntry({...workLogEntry, description: e.target.value})}
                  rows={3}
                />
              </div>
              
              <div>
                <Label htmlFor="hoursSpent">Hours Spent *</Label>
                <Input
                  id="hoursSpent"
                  type="number"
                  step="0.5"
                  min="0"
                  placeholder="e.g., 2.5"
                  value={workLogEntry.hoursSpent}
                  onChange={(e) => setWorkLogEntry({...workLogEntry, hoursSpent: e.target.value})}
                />
              </div>
              
              <div>
                <Label htmlFor="workNotes">Additional Notes</Label>
                <Textarea
                  id="workNotes"
                  placeholder="Any additional notes or observations..."
                  value={workLogEntry.notes}
                  onChange={(e) => setWorkLogEntry({...workLogEntry, notes: e.target.value})}
                  rows={2}
                />
              </div>
              
              <div className="flex space-x-2 pt-4">
                <Button 
                  variant="outline" 
                  onClick={() => setShowWorkLogModal(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleWorkLogSubmit}
                  disabled={createWorkLogMutation.isPending}
                  className="flex-1"
                >
                  {createWorkLogMutation.isPending ? "Saving..." : "Save Log"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
