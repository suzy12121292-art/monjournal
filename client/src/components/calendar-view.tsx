import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { JournalEntry } from "@shared/schema";
import { moodToEmoji } from "@/lib/mood-utils";

interface CalendarViewProps {
  entries: JournalEntry[];
  selectedDate: Date | null;
  onDateSelect: (date: Date) => void;
  currentMonth: number;
  currentYear: number;
  onMonthChange: (month: number, year: number) => void;
}

export default function CalendarView({
  entries,
  selectedDate,
  onDateSelect,
  currentMonth,
  currentYear,
  onMonthChange,
}: CalendarViewProps) {
  const months = [
    "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
    "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"
  ];

  const weekDays = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

  const firstDay = new Date(currentYear, currentMonth, 1);
  const lastDay = new Date(currentYear, currentMonth + 1, 0);
  const startDay = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1; // Adjust for Monday start

  const prevMonth = () => {
    if (currentMonth === 0) {
      onMonthChange(11, currentYear - 1);
    } else {
      onMonthChange(currentMonth - 1, currentYear);
    }
  };

  const nextMonth = () => {
    if (currentMonth === 11) {
      onMonthChange(0, currentYear + 1);
    } else {
      onMonthChange(currentMonth + 1, currentYear);
    }
  };

  const getEntriesForDate = (date: Date) => {
    return entries.filter(entry => 
      new Date(entry.date).toDateString() === date.toDateString()
    );
  };

  const getAverageMood = (dayEntries: JournalEntry[]) => {
    if (dayEntries.length === 0) return 0;
    const sum = dayEntries.reduce((acc, entry) => acc + entry.mood, 0);
    return Math.round(sum / dayEntries.length);
  };

  const getMoodColor = (avgMood: number) => {
    if (avgMood === 0) return "bg-secondary hover:bg-accent";
    if (avgMood <= 3) return "bg-red-300 hover:bg-red-400";
    if (avgMood <= 6) return "bg-secondary hover:bg-accent";
    if (avgMood <= 8) return "bg-accent hover:bg-accent/80";
    return "bg-primary hover:bg-primary/80";
  };

  const isCurrentWeek = (date: Date) => {
    const today = new Date();
    const weekDay = date.getDay();
    const startWeek = new Date(date);
    startWeek.setDate(date.getDate() - weekDay);
    const endWeek = new Date(startWeek);
    endWeek.setDate(startWeek.getDate() + 6);
    return today >= startWeek && today <= endWeek;
  };

  // Generate calendar days
  const calendarDays = [];
  
  // Previous month days
  const prevMonthLastDay = new Date(currentYear, currentMonth, 0).getDate();
  for (let i = startDay - 1; i >= 0; i--) {
    const day = prevMonthLastDay - i;
    const date = new Date(currentYear, currentMonth - 1, day);
    calendarDays.push({
      day,
      date,
      isCurrentMonth: false,
      isPrevMonth: true,
    });
  }

  // Current month days
  for (let day = 1; day <= lastDay.getDate(); day++) {
    const date = new Date(currentYear, currentMonth, day);
    calendarDays.push({
      day,
      date,
      isCurrentMonth: true,
      isPrevMonth: false,
    });
  }

  // Next month days
  const remainingDays = 42 - calendarDays.length; // 6 rows * 7 days
  for (let day = 1; day <= remainingDays; day++) {
    const date = new Date(currentYear, currentMonth + 1, day);
    calendarDays.push({
      day,
      date,
      isCurrentMonth: false,
      isPrevMonth: false,
    });
  }

  return (
    <Card className="shadow-lg" data-testid="calendar-view">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold" data-testid="calendar-title">
            📅 Calendrier
          </h2>
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={prevMonth}
              data-testid="button-previous-month"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <h3 className="text-lg font-medium min-w-[140px] text-center" data-testid="text-current-month">
              {months[currentMonth]} {currentYear}
            </h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={nextMonth}
              data-testid="button-next-month"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Week Days Header */}
        <div className="grid grid-cols-7 gap-2 mb-4">
          {weekDays.map(day => (
            <div
              key={day}
              className="text-center font-medium text-muted-foreground py-2"
              data-testid={`weekday-${day}`}
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-2">
          {calendarDays.map(({ day, date, isCurrentMonth }, index) => {
            const dayEntries = getEntriesForDate(date);
            const avgMood = getAverageMood(dayEntries);
            const isSelected = selectedDate && 
              selectedDate.toDateString() === date.toDateString();
            
            return (
              <div
                key={index}
                className={`
                  calendar-day p-3 rounded-lg text-center cursor-pointer relative
                  ${isCurrentMonth 
                    ? `${getMoodColor(avgMood)} text-foreground`
                    : 'bg-muted/30 text-muted-foreground opacity-50'
                  }
                  ${isSelected ? 'ring-2 ring-primary ring-offset-2' : ''}
                  ${isCurrentMonth && isCurrentWeek(date) ? 'ring-1 ring-pink-400' : ''}
                `}
                onClick={() => isCurrentMonth && onDateSelect(date)}
                data-testid={`calendar-day-${day}`}
              >
                {day}
                {dayEntries.length > 0 && isCurrentMonth && (
                  <>
                    {avgMood > 0 && (
                      <div 
                        className="absolute top-1 right-1 text-xs"
                        data-testid={`mood-emoji-${day}`}
                      >
                        {moodToEmoji(avgMood)}
                      </div>
                    )}
                    <div 
                      className="absolute top-1 left-1 text-xs"
                      data-testid={`entry-marker-${day}`}
                    >
                      📝
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-4 text-xs text-muted-foreground flex items-center gap-4">
          <div className="flex items-center gap-1">
            <span>📝</span>
            <span>Entrée</span>
          </div>
          <div className="flex items-center gap-1">
            <span>😊</span>
            <span>Humeur</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
