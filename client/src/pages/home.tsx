import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import VoiceRecorder from "@/components/voice-recorder";
import CalendarView from "@/components/calendar-view";
import MoodChart from "@/components/mood-chart";
import DayEntries from "@/components/day-entries";
import MoodFilters from "@/components/mood-filters";
import Statistics from "@/components/statistics";
import ExportSettings from "@/components/export-settings";
import { getDailyQuote } from "@/lib/quotes";
import { JournalEntry, User } from "@shared/schema";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function Home() {
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [filteredEntries, setFilteredEntries] = useState<JournalEntry[] | null>(null);
  const { user, isLoading: authLoading } = useAuth();
  const { isPremium, subscriptionStatus } = useSubscription();
  const { toast } = useToast();

  const { data: entries = [], isLoading, refetch } = useQuery<JournalEntry[]>({
    queryKey: ["/api/entries"],
    enabled: !!user,
  });

  const dailyQuote = getDailyQuote(new Date());

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
    setFilteredEntries(null);
  };

  const handleFilterChange = (filtered: JournalEntry[] | null) => {
    setFilteredEntries(filtered);
    setSelectedDate(null);
  };

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      toast({
        title: "Non connecté",
        description: "Redirection vers la page de connexion...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [user, authLoading, toast]);

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Chargement...</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Chargement du journal...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" data-testid="home-page">
      {/* Header */}
      <header className="gradient-primary text-white py-6 shadow-lg">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold mb-2" data-testid="header-title">
                IAM — Mon cher journal
              </h1>
              <p className="text-white/80" data-testid="header-subtitle">
                Bonjour {(user as User)?.firstName || (user as User)?.email} ! Utilise Chrome/Edge pour la dictée (Web Speech API)
              </p>
            </div>
            <div className="flex gap-2">
              {!isPremium && (
                <Link href="/subscribe">
                  <Button 
                    className="bg-yellow-500 hover:bg-yellow-600 text-black font-semibold"
                    data-testid="button-upgrade-premium"
                  >
                    ⭐ Passer à Premium
                  </Button>
                </Link>
              )}
              {isPremium && (
                <div className="px-3 py-1 bg-yellow-500 text-black rounded font-semibold text-sm">
                  ⭐ Premium Active
                </div>
              )}
              <Button
                onClick={handleLogout}
                variant="outline"
                className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                data-testid="button-logout"
              >
                🚪 Se déconnecter
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Daily Quote */}
        <div className="text-center mb-8">
          <div className="inline-block bg-card rounded-lg p-4 shadow-sm border">
            <p className="text-primary font-medium italic" data-testid="daily-quote">
              💬 Un message pour toi : {dailyQuote}
            </p>
          </div>
        </div>

        {/* Voice Recording Section */}
        <VoiceRecorder onEntrySaved={refetch} />

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Calendar Section */}
          <div className="lg:col-span-2">
            <CalendarView
              entries={entries}
              selectedDate={selectedDate}
              onDateSelect={handleDateSelect}
              currentMonth={currentMonth}
              currentYear={currentYear}
              onMonthChange={(month, year) => {
                setCurrentMonth(month);
                setCurrentYear(year);
              }}
            />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Day Entries */}
            <DayEntries 
              selectedDate={selectedDate}
              filteredEntries={filteredEntries}
              entries={entries}
            />

            {/* Mood Filters */}
            <MoodFilters 
              entries={entries}
              onFilterChange={handleFilterChange}
            />
          </div>
        </div>

        {/* Analytics Section */}
        <div className="grid md:grid-cols-2 gap-8 mt-8">
          <MoodChart 
            entries={entries} 
            currentMonth={currentMonth} 
            currentYear={currentYear} 
            type="monthly"
          />
          <MoodChart 
            entries={entries} 
            currentMonth={currentMonth} 
            currentYear={currentYear} 
            type="weekly"
          />
        </div>

        {/* Statistics Section */}
        <Statistics 
          entries={entries} 
          currentMonth={currentMonth} 
          currentYear={currentYear}
        />

        {/* Export & Settings Section */}
        <ExportSettings 
          entries={entries}
          selectedDate={selectedDate}
        />
      </div>
    </div>
  );
}