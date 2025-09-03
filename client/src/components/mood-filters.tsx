import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { JournalEntry } from "@shared/schema";
import { moodFilters, moodToRange } from "@/lib/mood-utils";

interface MoodFiltersProps {
  entries: JournalEntry[];
  onFilterChange: (filteredEntries: JournalEntry[] | null) => void;
}

export default function MoodFilters({ entries, onFilterChange }: MoodFiltersProps) {
  const handleMoodFilter = (emoji: string) => {
    const { min, max } = moodToRange(emoji);
    const filtered = entries.filter(entry => 
      entry.mood >= min && entry.mood <= max
    );
    onFilterChange(filtered);
  };

  const clearFilter = () => {
    onFilterChange(null);
  };

  return (
    <Card className="shadow-lg" data-testid="mood-filters">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold" data-testid="filters-title">
            🎭 Filtres par humeur
          </h3>
          <Button
            variant="outline"
            size="sm"
            onClick={clearFilter}
            data-testid="button-clear-filters"
          >
            Effacer
          </Button>
        </div>
        
        <div className="grid grid-cols-3 gap-2">
          {moodFilters.map((filter) => (
            <Button
              key={filter.emoji}
              variant="ghost"
              className="mood-emoji p-2 rounded-lg hover:bg-muted transition-colors text-center flex flex-col items-center h-auto"
              onClick={() => handleMoodFilter(filter.emoji)}
              data-testid={`filter-mood-${filter.emoji}`}
            >
              <div className="text-2xl mb-1">{filter.emoji}</div>
              <div className="text-xs">{filter.range}</div>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
