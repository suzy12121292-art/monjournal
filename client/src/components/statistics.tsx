import { Card, CardContent } from "@/components/ui/card";
import { JournalEntry } from "@shared/schema";

interface StatisticsProps {
  entries: JournalEntry[];
  currentMonth: number;
  currentYear: number;
}

export default function Statistics({ entries, currentMonth, currentYear }: StatisticsProps) {
  const monthEntries = entries.filter(entry => {
    const entryDate = new Date(entry.date);
    return entryDate.getMonth() === currentMonth && entryDate.getFullYear() === currentYear;
  });

  // Calculate statistics
  const totalEntries = monthEntries.length;
  const averageMood = totalEntries > 0 
    ? (monthEntries.reduce((sum, entry) => sum + entry.mood, 0) / totalEntries).toFixed(1)
    : "0";

  // Calculate streak (consecutive days with entries)
  const calculateStreak = () => {
    const today = new Date();
    const entriesByDate: { [key: string]: boolean } = {};
    
    entries.forEach(entry => {
      const dateStr = new Date(entry.date).toDateString();
      entriesByDate[dateStr] = true;
    });

    let streak = 0;
    let currentDate = new Date(today);
    
    while (entriesByDate[currentDate.toDateString()]) {
      streak++;
      currentDate.setDate(currentDate.getDate() - 1);
    }

    return streak;
  };

  const streakDays = calculateStreak();

  // Extract frequent keywords
  const getFrequentKeywords = () => {
    const stopWords = ["et","je","tu","il","elle","nous","vous","ils","elles","le","la","les","un","une","des","à","de","du","en","que","qui","dans","sur","avec","pour","par","au","aux"];
    const wordCount: Record<string, number> = {};

    monthEntries.forEach(entry => {
      const words = entry.text.toLowerCase().split(/\s+/)
        .map(word => word.replace(/[.,!?;:]/g, ''))
        .filter(word => word.length > 2 && !stopWords.includes(word));
      
      words.forEach(word => {
        wordCount[word] = (wordCount[word] || 0) + 1;
      });
    });

    return Object.entries(wordCount)
      .filter(([, count]) => count > 2)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([word]) => word);
  };

  const frequentKeywords = getFrequentKeywords();

  // Generate insights
  const generateInsights = () => {
    const insights = [];
    
    if (totalEntries === 0) {
      insights.push("• Commencez à écrire pour voir des insights personnalisés");
      return insights;
    }

    const avgMoodNum = parseFloat(averageMood);
    if (avgMoodNum > 7) {
      insights.push("• Votre humeur est généralement excellente ce mois-ci");
    } else if (avgMoodNum > 5) {
      insights.push("• Votre humeur est stable et positive ce mois-ci");
    } else {
      insights.push("• Prenez soin de votre bien-être émotionnel");
    }

    if (frequentKeywords.length > 0) {
      insights.push(`• Mots fréquents: ${frequentKeywords.slice(0, 3).join(", ")}`);
    }

    if (streakDays > 7) {
      insights.push("• Excellente constance dans vos entrées quotidiennes !");
    } else if (streakDays > 3) {
      insights.push("• Belle régularité dans vos entrées");
    }

    // Compare with previous month if possible
    const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear;
    const prevMonthEntries = entries.filter(entry => {
      const entryDate = new Date(entry.date);
      return entryDate.getMonth() === prevMonth && entryDate.getFullYear() === prevYear;
    });

    if (prevMonthEntries.length > 0) {
      const prevAvgMood = prevMonthEntries.reduce((sum, entry) => sum + entry.mood, 0) / prevMonthEntries.length;
      const improvement = ((avgMoodNum - prevAvgMood) / prevAvgMood * 100).toFixed(0);
      
      if (Math.abs(parseFloat(improvement)) > 5) {
        insights.push(`• Humeur ${parseFloat(improvement) > 0 ? 'en hausse' : 'en baisse'} de ${Math.abs(parseFloat(improvement))}% par rapport au mois dernier`);
      }
    }

    return insights;
  };

  const insights = generateInsights();

  return (
    <Card className="shadow-lg mt-8" data-testid="statistics">
      <CardContent className="p-6">
        <h3 className="text-2xl font-semibold mb-6" data-testid="statistics-title">
          📈 Statistiques & Résumé
        </h3>
        
        <div className="grid md:grid-cols-3 gap-6 mb-6">
          <div className="text-center">
            <div 
              className="text-3xl font-bold text-primary"
              data-testid="stat-total-entries"
            >
              {totalEntries}
            </div>
            <div className="text-sm text-muted-foreground">Entrées ce mois</div>
          </div>
          
          <div className="text-center">
            <div 
              className="text-3xl font-bold text-accent"
              data-testid="stat-average-mood"
            >
              {averageMood}
            </div>
            <div className="text-sm text-muted-foreground">Humeur moyenne</div>
          </div>
          
          <div className="text-center">
            <div 
              className="text-3xl font-bold text-secondary"
              data-testid="stat-streak-days"
            >
              {streakDays}
            </div>
            <div className="text-sm text-muted-foreground">Jours consécutifs</div>
          </div>
        </div>

        <div className="p-4 bg-muted rounded-lg">
          <h4 className="font-semibold mb-2" data-testid="insights-title">
            🔍 Insights du mois
          </h4>
          <ul className="text-sm space-y-1 text-muted-foreground">
            {insights.map((insight, index) => (
              <li key={index} data-testid={`insight-${index}`}>
                {insight}
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
