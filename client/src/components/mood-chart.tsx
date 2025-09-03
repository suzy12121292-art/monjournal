import { Card, CardContent } from "@/components/ui/card";
import { JournalEntry } from "@shared/schema";

interface MoodChartProps {
  entries: JournalEntry[];
  currentMonth: number;
  currentYear: number;
  type: "monthly" | "weekly";
}

export default function MoodChart({ entries, currentMonth, currentYear, type }: MoodChartProps) {
  const monthEntries = entries.filter(entry => {
    const entryDate = new Date(entry.date);
    return entryDate.getMonth() === currentMonth && entryDate.getFullYear() === currentYear;
  });

  const title = type === "monthly" ? "📊 Humeur du mois" : "📈 Humeur par semaine";

  const renderMonthlyChart = () => {
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const dailyData: { [key: number]: number[] } = {};

    // Group entries by day
    monthEntries.forEach(entry => {
      const day = new Date(entry.date).getDate();
      if (!dailyData[day]) dailyData[day] = [];
      dailyData[day].push(entry.mood);
    });

    const bars = [];
    for (let day = 1; day <= daysInMonth; day++) {
      const moods = dailyData[day] || [];
      const avgMood = moods.length > 0 
        ? Math.round(moods.reduce((a, b) => a + b, 0) / moods.length)
        : 0;
      
      const height = avgMood > 0 ? (avgMood / 10) * 100 : 10;
      const colorClass = avgMood <= 3 ? "bg-red-400" : 
                        avgMood <= 6 ? "bg-secondary" :
                        avgMood <= 8 ? "bg-accent" : "bg-primary";

      bars.push(
        <div
          key={day}
          className={`mood-bar rounded-t flex-1 min-w-[4px] ${colorClass}`}
          style={{ height: `${height}%` }}
          title={`Jour ${day}: ${avgMood > 0 ? `${avgMood}/10` : 'Pas d\'entrée'}`}
          data-testid={`mood-bar-day-${day}`}
        />
      );
    }

    return bars;
  };

  const renderWeeklyChart = () => {
    const weeklyData: { [key: number]: number[] } = {};

    // Group entries by week
    monthEntries.forEach(entry => {
      const date = new Date(entry.date);
      const firstDayOfMonth = new Date(currentYear, currentMonth, 1);
      const weekNumber = Math.ceil((date.getDate() + firstDayOfMonth.getDay()) / 7);
      
      if (!weeklyData[weekNumber]) weeklyData[weekNumber] = [];
      weeklyData[weekNumber].push(entry.mood);
    });

    const bars = [];
    for (let week = 1; week <= 6; week++) {
      const moods = weeklyData[week] || [];
      const avgMood = moods.length > 0 
        ? Math.round(moods.reduce((a, b) => a + b, 0) / moods.length)
        : 0;
      
      const height = avgMood > 0 ? (avgMood / 10) * 100 : 10;
      const colorClass = avgMood <= 3 ? "bg-red-400" : 
                        avgMood <= 6 ? "bg-secondary" :
                        avgMood <= 8 ? "bg-accent" : "bg-primary";

      bars.push(
        <div key={week} className="flex flex-col items-center">
          <div
            className={`mood-bar rounded-t w-8 ${colorClass}`}
            style={{ height: `${height}%` }}
            title={`Semaine ${week}: ${avgMood > 0 ? `${avgMood}/10` : 'Pas d\'entrée'}`}
            data-testid={`mood-bar-week-${week}`}
          />
          <span 
            className="text-xs text-muted-foreground mt-2"
            data-testid={`week-label-${week}`}
          >
            S{week}
          </span>
        </div>
      );
    }

    return bars;
  };

  return (
    <Card className="shadow-lg" data-testid={`mood-chart-${type}`}>
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold mb-4" data-testid={`chart-title-${type}`}>
          {title}
        </h3>
        
        <div className={`flex items-end h-32 ${type === "monthly" ? "gap-1" : "justify-between gap-2"}`}>
          {type === "monthly" ? renderMonthlyChart() : renderWeeklyChart()}
        </div>
        
        <div className="mt-4 text-xs text-muted-foreground text-center">
          {type === "monthly" 
            ? "Évolution de l'humeur sur le mois"
            : "Moyenne par semaine"
          }
        </div>
      </CardContent>
    </Card>
  );
}
