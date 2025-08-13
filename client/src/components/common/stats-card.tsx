import { Card } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";
import { Link } from "wouter";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  iconColor: string;
  valueColor?: string;
  href?: string;
  onClick?: () => void;
}

export function StatsCard({ title, value, icon: Icon, iconColor, valueColor = "text-slate-900", href, onClick }: StatsCardProps) {
  const content = (
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-slate-600">{title}</p>
        <p className={`text-2xl font-bold mt-1 ${valueColor}`}>{value}</p>
      </div>
      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${iconColor}`}>
        <Icon className="text-xl" size={24} />
      </div>
    </div>
  );

  if (href) {
    return (
      <Link href={href}>
        <Card className="p-6 cursor-pointer hover:shadow-lg transition-shadow border-2 hover:border-blue-200">
          {content}
        </Card>
      </Link>
    );
  }

  if (onClick) {
    return (
      <Card className="p-6 cursor-pointer hover:shadow-lg transition-shadow border-2 hover:border-blue-200" onClick={onClick}>
        {content}
      </Card>
    );
  }

  return (
    <Card className="p-6">
      {content}
    </Card>
  );
}
