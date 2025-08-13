import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Plus, FileText, Calendar, User, Award, TrendingUp, Target, Zap, Brain, Users2, AlertTriangle, CheckCircle2, Edit, Search } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const skillLevels = {
  expert: { label: "Expert", variant: "default" as const, color: "bg-green-500" },
  moderate: { label: "Moderate", variant: "secondary" as const, color: "bg-blue-500" },
  training: { label: "Training", variant: "outline" as const, color: "bg-yellow-500" },
  cannot: { label: "Cannot", variant: "destructive" as const, color: "bg-red-500" }
};

const performanceRatings = {
  excellent: { label: "Excellent", color: "bg-green-500" },
  good: { label: "Good", color: "bg-blue-500" },
  satisfactory: { label: "Satisfactory", color: "bg-yellow-500" },
  needs_improvement: { label: "Needs Improvement", color: "bg-orange-500" },
  unsatisfactory: { label: "Unsatisfactory", color: "bg-red-500" }
};

const evaluationSchema = z.object({
  employeeId: z.string().min(1, "Employee is required"),
  period: z.enum(["monthly", "quarterly", "annual"]),
  dateOfJoining: z.string().optional(),
  totalExperience: z.string().optional(),
  canLoadUnloadMachine: z.enum(["expert", "moderate", "training", "cannot"]).optional(),
  canHarvestMachine: z.enum(["expert", "moderate", "training", "cannot"]).optional(),
  cutterBarSection: z.enum(["expert", "moderate", "training", "cannot"]).optional(),
  feederBarSection: z.enum(["expert", "moderate", "training", "cannot"]).optional(),
  threshingSection: z.enum(["expert", "moderate", "training", "cannot"]).optional(),
  sieveBoxAndAugers: z.enum(["expert", "moderate", "training", "cannot"]).optional(),
  grainTankAndAugers: z.enum(["expert", "moderate", "training", "cannot"]).optional(),
  chassisSection: z.enum(["expert", "moderate", "training", "cannot"]).optional(),
  lubricantsOils: z.enum(["expert", "moderate", "training", "cannot"]).optional(),
  engineSection: z.enum(["expert", "moderate", "training", "cannot"]).optional(),
  others: z.enum(["expert", "moderate", "training", "cannot"]).optional(),
  overallRating: z.enum(["excellent", "good", "satisfactory", "needs_improvement", "unsatisfactory"]).optional(),
  comments: z.string().optional(),
});

type EvaluationFormData = z.infer<typeof evaluationSchema>;

export default function EmployeeEvaluations() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedEvaluation, setSelectedEvaluation] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<"evaluations" | "analytics" | "assignments">("evaluations");
  const [searchTechnician, setSearchTechnician] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<EvaluationFormData>({
    resolver: zodResolver(evaluationSchema),
    defaultValues: {
      period: "monthly"
    }
  });

  // Fetch evaluations
  const { data: evaluations, isLoading } = useQuery({
    queryKey: ["/api/employee-evaluations"],
  });

  // Fetch technicians for dropdown
  const { data: technicians } = useQuery({
    queryKey: ["/api/users/technicians"],
  });

  const createEvaluationMutation = useMutation({
    mutationFn: async (data: EvaluationFormData) => {
      return apiRequest("POST", "/api/employee-evaluations", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employee-evaluations"] });
      setIsCreateModalOpen(false);
      form.reset();
      toast({
        title: "Success",
        description: "Employee evaluation created successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create evaluation",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: EvaluationFormData) => {
    createEvaluationMutation.mutate(data);
  };

  const SkillBadge = ({ skill, level }: { skill: string; level?: string }) => {
    if (!level) return <span className="text-gray-400">Not assessed</span>;
    const skillInfo = skillLevels[level as keyof typeof skillLevels];
    return (
      <div className="flex items-center gap-2">
        <div className={`w-3 h-3 rounded-full ${skillInfo.color}`}></div>
        <span className="text-sm">{skillInfo.label}</span>
      </div>
    );
  };

  const RatingBadge = ({ rating }: { rating?: string }) => {
    if (!rating) return <span className="text-gray-400">Not rated</span>;
    const ratingInfo = performanceRatings[rating as keyof typeof performanceRatings];
    return (
      <div className="flex items-center gap-2">
        <div className={`w-3 h-3 rounded-full ${ratingInfo.color}`}></div>
        <span className="text-sm font-medium">{ratingInfo.label}</span>
      </div>
    );
  };

  // Calculate skill statistics for intelligent insights
  const getSkillAnalytics = () => {
    if (!evaluations?.length) return null;

    const skillFields = [
      'canLoadUnloadMachine', 'canHarvestMachine', 'cutterBarSection', 
      'feederBarSection', 'threshingSection', 'sieveBoxAndAugers',
      'grainTankAndAugers', 'chassisSection', 'lubricantsOils', 'engineSection'
    ];

    const skillStats = skillFields.map(skill => {
      const skillData = evaluations.map(evaluation => evaluation[skill]).filter(Boolean);
      const expertCount = skillData.filter(level => level === 'expert').length;
      const moderateCount = skillData.filter(level => level === 'moderate').length;
      const trainingCount = skillData.filter(level => level === 'training').length;
      const cannotCount = skillData.filter(level => level === 'cannot').length;
      
      return {
        skill: skill.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()),
        expert: expertCount,
        moderate: moderateCount,
        training: trainingCount,
        cannot: cannotCount,
        total: skillData.length,
        skillGap: (trainingCount + cannotCount) / skillData.length * 100
      };
    });

    return skillStats.sort((a, b) => b.skillGap - a.skillGap);
  };

  // Get recommended technician for a service type
  const getRecommendedTechnician = (serviceType: string) => {
    if (!evaluations?.length || !technicians?.length) return null;

    const scoreMap: Record<string, Record<string, number>> = {
      'engine_repair': {
        'engineSection': 40,
        'lubricantsOils': 20,
        'chassisSection': 20,
        'canLoadUnloadMachine': 20
      },
      'harvesting_issue': {
        'canHarvestMachine': 50,
        'cutterBarSection': 30,
        'threshingSection': 20
      },
      'mechanical_repair': {
        'chassisSection': 30,
        'engineSection': 25,
        'lubricantsOils': 15,
        'sieveBoxAndAugers': 15,
        'grainTankAndAugers': 15
      }
    };

    const weights = scoreMap[serviceType] || scoreMap['mechanical_repair'];
    
    const scoredTechnicians = evaluations.map(evaluation => {
      let totalScore = 0;
      let maxPossibleScore = 0;

      Object.entries(weights).forEach(([skill, weight]) => {
        const skillLevel = evaluation[skill as keyof typeof evaluation];
        const skillScore = {
          'expert': 4,
          'moderate': 3,
          'training': 2,
          'cannot': 1
        }[skillLevel as string] || 0;
        
        totalScore += skillScore * weight;
        maxPossibleScore += 4 * weight;
      });

      const technician = technicians.find(t => t.id === evaluation.employeeId);
      return {
        ...evaluation,
        technician,
        score: (totalScore / maxPossibleScore) * 100,
        availability: 'available' // This could be enhanced with real availability data
      };
    }).sort((a, b) => b.score - a.score);

    return scoredTechnicians.slice(0, 3);
  };

  const skillAnalytics = getSkillAnalytics();

  // Filter technicians based on search
  const filteredTechnicians = technicians?.filter(tech => 
    tech.fullName.toLowerCase().includes(searchTechnician.toLowerCase())
  );

  const editForm = useForm<EvaluationFormData>({
    resolver: zodResolver(evaluationSchema),
    defaultValues: {
      employeeId: "",
      period: "",
      dateOfJoining: "",
      totalExperience: "",
      canLoadUnloadMachine: "",
      canHarvestMachine: "",
      cutterBarSection: "",
      feederBarSection: "",
      threshingSection: "",
      sieveBoxAndAugers: "",
      grainTankAndAugers: "",
      chassisSection: "",
      lubricantsOils: "",
      engineSection: "",
      others: "",
      overallRating: "",
      comments: "",
    },
  });

  const onEditSubmit = async (data: EvaluationFormData) => {
    try {
      if (!selectedEvaluation) return;
      
      await apiRequest(`/api/employee-evaluations/${selectedEvaluation.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      
      queryClient.invalidateQueries({ queryKey: ["/api/employee-evaluations"] });
      setIsEditModalOpen(false);
      setSelectedEvaluation(null);
      editForm.reset();
      toast({
        title: "Success",
        description: "Employee evaluation updated successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update evaluation",
        variant: "destructive",
      });
    }
  };

  const openEditModal = (evaluation: any) => {
    setSelectedEvaluation(evaluation);
    editForm.reset({
      employeeId: evaluation.employeeId,
      period: evaluation.period,
      dateOfJoining: evaluation.dateOfJoining ? new Date(evaluation.dateOfJoining).toISOString().split('T')[0] : "",
      totalExperience: evaluation.totalExperience || "",
      canLoadUnloadMachine: evaluation.canLoadUnloadMachine,
      canHarvestMachine: evaluation.canHarvestMachine,
      cutterBarSection: evaluation.cutterBarSection,
      feederBarSection: evaluation.feederBarSection,
      threshingSection: evaluation.threshingSection,
      sieveBoxAndAugers: evaluation.sieveBoxAndAugers,
      grainTankAndAugers: evaluation.grainTankAndAugers,
      chassisSection: evaluation.chassisSection,
      lubricantsOils: evaluation.lubricantsOils,
      engineSection: evaluation.engineSection,
      others: evaluation.others,
      overallRating: evaluation.overallRating,
      comments: evaluation.comments || "",
    });
    setIsEditModalOpen(true);
  };

  // Prepare chart data
  const performanceChartData = [
    { name: 'Excellent', value: evaluations?.filter(e => e.overallRating === 'excellent').length || 0, color: '#10B981' },
    { name: 'Good', value: evaluations?.filter(e => e.overallRating === 'good').length || 0, color: '#3B82F6' },
    { name: 'Satisfactory', value: evaluations?.filter(e => e.overallRating === 'satisfactory').length || 0, color: '#F59E0B' },
    { name: 'Needs Improvement', value: evaluations?.filter(e => e.overallRating === 'needs_improvement').length || 0, color: '#EF4444' }
  ];

  const skillGapChartData = skillAnalytics?.slice(0, 8).map(skill => ({
    name: skill.skill.replace(/([A-Z])/g, ' $1').substring(0, 15),
    expert: skill.expert,
    moderate: skill.moderate,
    training: skill.training,
    cannot: skill.cannot
  }));

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Employee Evaluations</h1>
        </div>
        <div className="text-center py-12">Loading evaluations...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Employee Evaluations</h1>
          <p className="text-gray-600 dark:text-gray-400">Track skills, analyze performance, and optimize technician assignments</p>
        </div>
        <Button onClick={() => setIsCreateModalOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          New Evaluation
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={(value: any) => setActiveTab(value)} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="evaluations" className="gap-2">
            <FileText className="h-4 w-4" />
            Evaluations
          </TabsTrigger>
          <TabsTrigger value="analytics" className="gap-2">
            <Brain className="h-4 w-4" />
            Skill Analytics
          </TabsTrigger>
          <TabsTrigger value="assignments" className="gap-2">
            <Zap className="h-4 w-4" />
            Smart Assignment
          </TabsTrigger>
        </TabsList>

        <TabsContent value="evaluations" className="space-y-6">
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search technicians..."
              value={searchTechnician}
              onChange={(e) => setSearchTechnician(e.target.value)}
              className="pl-10"
            />
          </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-blue-500" />
              <div>
                <p className="text-2xl font-bold">{evaluations?.length || 0}</p>
                <p className="text-sm text-gray-600">Total Evaluations</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <User className="h-5 w-5 text-green-500" />
              <div>
                <p className="text-2xl font-bold">{technicians?.length || 0}</p>
                <p className="text-sm text-gray-600">Total Employees</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-yellow-500" />
              <div>
                <p className="text-2xl font-bold">
                  {evaluations?.filter((e: any) => e.overallRating === 'excellent').length || 0}
                </p>
                <p className="text-sm text-gray-600">Excellent Ratings</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-purple-500" />
              <div>
                <p className="text-2xl font-bold">
                  {Math.round(((evaluations?.filter((e: any) => e.overallRating === 'excellent' || e.overallRating === 'good').length || 0) / (evaluations?.length || 1)) * 100)}%
                </p>
                <p className="text-sm text-gray-600">Performance Rate</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Evaluations List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {evaluations?.map((evaluation: any) => {
          const employee = technicians?.find((t: any) => t.id === evaluation.employeeId);
          return (
            <Card key={evaluation.id} className="cursor-pointer hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">{employee?.fullName || 'Unknown Employee'}</CardTitle>
                    <CardDescription className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      {new Date(evaluation.evaluationDate).toLocaleDateString()}
                      <Badge variant="outline" className="ml-2">
                        {evaluation.period?.charAt(0).toUpperCase() + evaluation.period?.slice(1)}
                      </Badge>
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => openEditModal(evaluation)}
                      className="gap-2"
                    >
                      <Edit className="h-4 w-4" />
                      Edit
                    </Button>
                    <RatingBadge rating={evaluation.overallRating} />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {evaluation.totalExperience && (
                    <div>
                      <p className="text-sm font-medium text-gray-600">Experience: {evaluation.totalExperience}</p>
                    </div>
                  )}
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="font-medium mb-2">Core Skills</p>
                      <div className="space-y-1">
                        <div className="flex justify-between">
                          <span>Load/Unload:</span>
                          <SkillBadge skill="loadUnload" level={evaluation.canLoadUnloadMachine} />
                        </div>
                        <div className="flex justify-between">
                          <span>Harvest:</span>
                          <SkillBadge skill="harvest" level={evaluation.canHarvestMachine} />
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <p className="font-medium mb-2">Technical Skills</p>
                      <div className="space-y-1">
                        <div className="flex justify-between">
                          <span>Engine:</span>
                          <SkillBadge skill="engine" level={evaluation.engineSection} />
                        </div>
                        <div className="flex justify-between">
                          <span>Chassis:</span>
                          <SkillBadge skill="chassis" level={evaluation.chassisSection} />
                        </div>
                      </div>
                    </div>
                  </div>

                  {evaluation.comments && (
                    <div className="pt-2 border-t">
                      <p className="text-sm text-gray-600">{evaluation.comments}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {evaluations?.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Evaluations Yet</h3>
            <p className="text-gray-600 mb-4">Create your first employee evaluation to start tracking technician skills.</p>
            <Button onClick={() => setIsCreateModalOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Create First Evaluation
            </Button>
          </CardContent>
        </Card>
      )}
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          {/* Performance Overview Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-blue-500" />
                  Performance Distribution
                </CardTitle>
                <CardDescription>Overall team performance ratings</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={performanceChartData}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, value }) => value > 0 ? `${name}: ${value}` : ''}
                    >
                      {performanceChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5 text-purple-500" />
                  Skill Level Distribution
                </CardTitle>
                <CardDescription>Technical skill levels across the team</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={skillGapChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="expert" stackId="a" fill="#10B981" name="Expert" />
                    <Bar dataKey="moderate" stackId="a" fill="#3B82F6" name="Moderate" />
                    <Bar dataKey="training" stackId="a" fill="#F59E0B" name="Training" />
                    <Bar dataKey="cannot" stackId="a" fill="#EF4444" name="Cannot" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Skill Gap Analysis */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-red-500" />
                  Critical Skill Gaps
                </CardTitle>
                <CardDescription>Areas needing immediate training attention</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {skillAnalytics?.slice(0, 5).map((skill, index) => (
                    <div key={skill.skill} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">{skill.skill}</span>
                        <span className="text-sm text-red-600">{Math.round(skill.skillGap)}% gap</span>
                      </div>
                      <Progress value={skill.skillGap} className="h-2" />
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>Expert: {skill.expert}</span>
                        <span>Training/Cannot: {skill.training + skill.cannot}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                  Strong Skills
                </CardTitle>
                <CardDescription>Areas with high expertise coverage</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {skillAnalytics?.slice().reverse().slice(0, 5).map((skill) => (
                    <div key={skill.skill} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">{skill.skill}</span>
                        <span className="text-sm text-green-600">{skill.expert} experts</span>
                      </div>
                      <div className="flex gap-1 h-2">
                        <div className="bg-green-500 rounded" style={{width: `${(skill.expert / skill.total) * 100}%`}}></div>
                        <div className="bg-blue-500 rounded" style={{width: `${(skill.moderate / skill.total) * 100}%`}}></div>
                        <div className="bg-yellow-500 rounded" style={{width: `${(skill.training / skill.total) * 100}%`}}></div>
                        <div className="bg-red-500 rounded" style={{width: `${(skill.cannot / skill.total) * 100}%`}}></div>
                      </div>
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>Total: {skill.total} technicians</span>
                        <span>{Math.round((skill.expert + skill.moderate) / skill.total * 100)}% competent</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Performance Trends */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-blue-500" />
                Team Performance Overview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {evaluations?.filter(e => e.overallRating === 'excellent').length || 0}
                  </div>
                  <div className="text-sm text-gray-600">Excellent Performers</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {evaluations?.filter(e => e.overallRating === 'good').length || 0}
                  </div>
                  <div className="text-sm text-gray-600">Good Performers</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-600">
                    {evaluations?.filter(e => e.overallRating === 'satisfactory').length || 0}
                  </div>
                  <div className="text-sm text-gray-600">Satisfactory</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">
                    {evaluations?.filter(e => e.overallRating === 'needs_improvement').length || 0}
                  </div>
                  <div className="text-sm text-gray-600">Need Improvement</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="assignments" className="space-y-6">
          {/* Smart Assignment Tool */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-purple-500" />
                  Engine Repair Specialists
                </CardTitle>
                <CardDescription>Best technicians for engine-related issues</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {getRecommendedTechnician('engine_repair')?.slice(0, 3).map((tech, index) => (
                    <div key={tech.employeeId} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${
                          index === 0 ? 'bg-gold bg-yellow-500' : index === 1 ? 'bg-gray-400' : 'bg-amber-600'
                        }`}>
                          {index + 1}
                        </div>
                        <div>
                          <div className="font-medium">{tech.technician?.fullName}</div>
                          <div className="text-sm text-gray-500">Score: {Math.round(tech.score)}%</div>
                        </div>
                      </div>
                      <Badge variant={tech.availability === 'available' ? 'default' : 'secondary'}>
                        {tech.availability}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users2 className="h-5 w-5 text-green-500" />
                  Harvesting Experts
                </CardTitle>
                <CardDescription>Top performers for harvesting operations</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {getRecommendedTechnician('harvesting_issue')?.slice(0, 3).map((tech, index) => (
                    <div key={tech.employeeId} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${
                          index === 0 ? 'bg-gold bg-yellow-500' : index === 1 ? 'bg-gray-400' : 'bg-amber-600'
                        }`}>
                          {index + 1}
                        </div>
                        <div>
                          <div className="font-medium">{tech.technician?.fullName}</div>
                          <div className="text-sm text-gray-500">Score: {Math.round(tech.score)}%</div>
                        </div>
                      </div>
                      <Badge variant={tech.availability === 'available' ? 'default' : 'secondary'}>
                        {tech.availability}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Training Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-orange-500" />
                Training Recommendations
              </CardTitle>
              <CardDescription>Suggested training programs based on skill gaps</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {skillAnalytics?.slice(0, 6).map((skill) => (
                  <div key={skill.skill} className="p-4 border rounded-lg">
                    <div className="font-medium mb-2">{skill.skill}</div>
                    <div className="text-sm text-gray-600 mb-3">
                      {skill.training + skill.cannot} technicians need training
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs bg-orange-100 text-orange-800 px-2 py-1 rounded">
                        High Priority
                      </span>
                      <span className="text-xs text-gray-500">
                        {Math.round(skill.skillGap)}% gap
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Edit Evaluation Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Employee Evaluation</DialogTitle>
          </DialogHeader>

          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(onEditSubmit)} className="space-y-6">
              {/* Basic Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Basic Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormField
                      control={editForm.control}
                      name="employeeId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Employee *</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select employee" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {filteredTechnicians?.map((tech: any) => (
                                <SelectItem key={tech.id} value={tech.id}>
                                  {tech.fullName}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={editForm.control}
                      name="period"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Evaluation Period *</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="monthly">Monthly</SelectItem>
                              <SelectItem value="quarterly">Quarterly</SelectItem>
                              <SelectItem value="annual">Annual</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={editForm.control}
                      name="totalExperience"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Total Experience</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., 2Y - 7M - 5D" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={editForm.control}
                    name="dateOfJoining"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Date of Joining</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* Core Operational Skills */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Core Operational Skills</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={editForm.control}
                      name="canLoadUnloadMachine"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Can Load/Unload Machine</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select skill level" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {Object.entries(skillLevels).map(([value, info]) => (
                                <SelectItem key={value} value={value}>
                                  {info.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={editForm.control}
                      name="canHarvestMachine"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Can Harvest Machine</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select skill level" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {Object.entries(skillLevels).map(([value, info]) => (
                                <SelectItem key={value} value={value}>
                                  {info.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Actions */}
              <div className="flex justify-end gap-4">
                <Button type="button" variant="outline" onClick={() => setIsEditModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Update Evaluation</Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Create Evaluation Modal */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>New Employee Evaluation</DialogTitle>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Basic Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Basic Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="employeeId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Employee *</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select employee" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {technicians?.map((tech: any) => (
                                <SelectItem key={tech.id} value={tech.id}>
                                  {tech.fullName}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="period"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Evaluation Period *</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="monthly">Monthly</SelectItem>
                              <SelectItem value="quarterly">Quarterly</SelectItem>
                              <SelectItem value="annual">Annual</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="totalExperience"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Total Experience</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., 2Y - 7M - 5D" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="dateOfJoining"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Date of Joining</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* Core Operational Skills */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Core Operational Skills</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="canLoadUnloadMachine"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Can Load/Unload Machine</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select skill level" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {Object.entries(skillLevels).map(([value, info]) => (
                                <SelectItem key={value} value={value}>
                                  {info.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="canHarvestMachine"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Can Harvest Machine</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select skill level" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {Object.entries(skillLevels).map(([value, info]) => (
                                <SelectItem key={value} value={value}>
                                  {info.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Technical Skills */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Technical Skills Assessment</CardTitle>
                  <CardDescription>Evaluate technical expertise in different machinery sections</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="cutterBarSection"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Cutter Bar Section</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select level" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {Object.entries(skillLevels).map(([value, info]) => (
                                <SelectItem key={value} value={value}>
                                  {info.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="feederBarSection"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Feeder Bar Section</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select level" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {Object.entries(skillLevels).map(([value, info]) => (
                                <SelectItem key={value} value={value}>
                                  {info.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="threshingSection"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Threshing Section</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select level" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {Object.entries(skillLevels).map(([value, info]) => (
                                <SelectItem key={value} value={value}>
                                  {info.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="sieveBoxAndAugers"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Sieve Box & Augers</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select level" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {Object.entries(skillLevels).map(([value, info]) => (
                                <SelectItem key={value} value={value}>
                                  {info.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="grainTankAndAugers"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Grain Tank & Augers</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select level" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {Object.entries(skillLevels).map(([value, info]) => (
                                <SelectItem key={value} value={value}>
                                  {info.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="chassisSection"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Chassis Section</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select level" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {Object.entries(skillLevels).map(([value, info]) => (
                                <SelectItem key={value} value={value}>
                                  {info.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="lubricantsOils"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Lubricants & Oils</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select level" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {Object.entries(skillLevels).map(([value, info]) => (
                                <SelectItem key={value} value={value}>
                                  {info.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="engineSection"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Engine Section</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select level" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {Object.entries(skillLevels).map(([value, info]) => (
                                <SelectItem key={value} value={value}>
                                  {info.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="others"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Others</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select level" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {Object.entries(skillLevels).map(([value, info]) => (
                                <SelectItem key={value} value={value}>
                                  {info.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Overall Assessment */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Overall Assessment</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="overallRating"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Overall Performance Rating</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select overall rating" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {Object.entries(performanceRatings).map(([value, info]) => (
                              <SelectItem key={value} value={value}>
                                {info.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="comments"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Comments & Recommendations</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Add any additional comments, recommendations, or areas for improvement..."
                            className="min-h-[100px]"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={createEvaluationMutation.isPending}>
                  {createEvaluationMutation.isPending ? "Creating..." : "Create Evaluation"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}