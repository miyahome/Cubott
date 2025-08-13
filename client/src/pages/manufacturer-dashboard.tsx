import { useQuery } from "@tanstack/react-query";
import { StatsCard } from "@/components/common/stats-card";
import { Card, CardContent } from "@/components/ui/card";
import { Clock, CheckCircle, XCircle, FileText, TrendingUp } from "lucide-react";
import { useLocation } from "wouter";

export default function ManufacturerDashboard() {
  const { data: approvals = [], isLoading } = useQuery({
    queryKey: ["/api/approvals"],
  });

  const pendingApprovals = approvals.filter((a: any) => a.status === 'pending_manufacturer_approval');
  const approvedRequests = approvals.filter((a: any) => a.status === 'approved');
  const rejectedRequests = approvals.filter((a: any) => a.status === 'cancelled');

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-slate-200 rounded w-64 mb-2"></div>
          <div className="h-4 bg-slate-200 rounded w-48"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl p-6 border border-slate-200 animate-pulse">
              <div className="h-16"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Manufacturer Dashboard</h2>
        <p className="text-slate-600 mt-1">Monitor approval requests and review service warranties</p>
      </div>

      {/* Approval Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatsCard
          title="Pending Approvals"
          value={pendingApprovals.length}
          icon={Clock}
          iconColor="bg-amber-100 text-amber-600"
          valueColor="text-amber-600"
          href="/approvals?status=pending"
        />
        <StatsCard
          title="Approved Requests"
          value={approvedRequests.length}
          icon={CheckCircle}
          iconColor="bg-green-100 text-green-600"
          valueColor="text-green-600"
          href="/approvals?status=approved"
        />
        <StatsCard
          title="Rejected Requests"
          value={rejectedRequests.length}
          icon={XCircle}
          iconColor="bg-red-100 text-red-600"
          valueColor="text-red-600"
          href="/approvals?status=rejected"
        />
        <StatsCard
          title="Total Requests"
          value={approvals.length}
          icon={FileText}
          iconColor="bg-blue-100 text-blue-600"
          href="/approvals"
        />
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Approvals */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-900">Recent Pending Approvals</h3>
              <Clock className="h-5 w-5 text-amber-600" />
            </div>
            <div className="space-y-3">
              {pendingApprovals.length === 0 ? (
                <p className="text-slate-500 text-sm">No pending approvals</p>
              ) : (
                pendingApprovals.slice(0, 5).map((approval: any) => (
                  <div key={approval.id} className="flex items-center justify-between p-3 bg-amber-50 rounded-lg">
                    <div>
                      <p className="font-medium text-slate-900">{approval.ticketNumber}</p>
                      <p className="text-sm text-slate-600">{approval.customerName}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-amber-600 font-medium">
                        {approval.type === 'warranty_claim' ? 'Warranty' : 'Service'}
                      </p>
                      <p className="text-xs text-slate-500">{approval.chassisNumber}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Approval Activity Summary */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-900">This Week's Activity</h3>
              <TrendingUp className="h-5 w-5 text-blue-600" />
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Requests Reviewed</span>
                <span className="font-semibold text-slate-900">{approvedRequests.length + rejectedRequests.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Approval Rate</span>
                <span className="font-semibold text-green-600">
                  {approvedRequests.length + rejectedRequests.length > 0 
                    ? Math.round((approvedRequests.length / (approvedRequests.length + rejectedRequests.length)) * 100)
                    : 0}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Average Response Time</span>
                <span className="font-semibold text-blue-600">2.3h</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Warranty Claims</span>
                <span className="font-semibold text-slate-900">
                  {approvals.filter((a: any) => a.type === 'warranty_claim').length}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}