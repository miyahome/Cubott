import { useQuery } from "@tanstack/react-query";
import { StatsCard } from "@/components/common/stats-card";
import { ClipboardList, Clock, Wrench, CheckCircle, Users, UserCheck, Activity } from "lucide-react";
import type { DashboardStats } from "@/types";

export default function Dashboard() {
  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: technicians, isLoading: techLoading } = useQuery({
    queryKey: ["/api/users/technicians"],
  });

  const { data: customers, isLoading: customersLoading } = useQuery({
    queryKey: ["/api/customers"],
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Dashboard</h2>
          <p className="text-slate-600 mt-1">Overview of your service operations</p>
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
        <h2 className="text-2xl font-bold text-slate-900">Dashboard</h2>
        <p className="text-slate-600 mt-1">Overview of your service operations</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatsCard
          title="Total Customers"
          value={customers?.length || 0}
          icon={Users}
          iconColor="bg-blue-100 text-blue-600"
          href="/customers"
        />
        <StatsCard
          title="Active Technicians"
          value={technicians?.length || 0}
          icon={UserCheck}
          iconColor="bg-green-100 text-green-600"
          href="/technicians"
        />
        <StatsCard
          title="Service Requests"
          value={stats?.totalRequests || 0}
          icon={ClipboardList}
          iconColor="bg-purple-100 text-purple-600"
          href="/service-requests"
        />
        <StatsCard
          title="Work Logs"
          value={stats?.totalLogs || 0}
          icon={Activity}
          iconColor="bg-orange-100 text-orange-600"
          href="/technicians"
        />
      </div>

      {/* Service Request Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatsCard
          title="Pending Requests"
          value={stats?.pendingRequests || 0}
          icon={Clock}
          iconColor="bg-amber-100 text-amber-600"
          valueColor="text-amber-600"
          href="/service-requests?status=pending"
        />
        <StatsCard
          title="In Progress"
          value={stats?.inProgressRequests || 0}
          icon={Wrench}
          iconColor="bg-blue-100 text-blue-600"
          valueColor="text-blue-600"
          href="/service-requests?status=in_progress"
        />
        <StatsCard
          title="Completed"
          value={stats?.completedRequests || 0}
          icon={CheckCircle}
          iconColor="bg-green-100 text-green-600"
          valueColor="text-green-600"
          href="/service-requests?status=completed"
        />
        <StatsCard
          title="Employee Evaluations"
          value={stats?.totalEvaluations || 0}
          icon={UserCheck}
          iconColor="bg-indigo-100 text-indigo-600"
          href="/employee-evaluations"
        />
      </div>


    </div>
  );
}
