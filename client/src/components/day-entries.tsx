import { Card, CardContent } from "@/components/ui/card";
import { JournalEntry } from "@shared/schema";
import { moodToEmoji } from "@/lib/mood-utils";
import { getDailyQuote } from "@/lib/quotes";

interface DayEntriesProps {
  selectedDate: Date | null;
  filteredEntries: JournalEntry[] | null;
  entries: JournalEntry[];
}

export default function DayEntries({ selectedDate, filteredEntries, entries }: DayEntriesProps) {
  let displayEntries: JournalEntry[] = [];
  let title = "📖 Entrées";

  if (filteredEntries) {
    displayEntries = filteredEntries;
    title = "🔍 Résultats filtrés";
  } else if (selectedDate) {
    displayEntries = entries.filter(entry =>
      new Date(entry.date).toDateString() === selectedDate.toDateString()
    );
    title = `📖 Entrées du ${selectedDate.toLocaleDateString('fr-FR')}`;
  }

  return (
    <Card className="shadow-lg" data-testid="day-entries">
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold mb-4" data-testid="entries-title">
          {title}
        </h3>

        {displayEntries.length === 0 ? (
          <div className="text-muted-foreground text-center py-4" data-testid="no-entries">
            {selectedDate 
              ? "Aucune entrée pour ce jour"
              : filteredEntries 
              ? "Aucune entrée correspondante"
              : "Sélectionnez un jour pour voir les entrées"
            }
          </div>
        ) : (
          <div className="space-y-4">
            {displayEntries.map((entry) => (
              <div
                key={entry.id}
                className="border-l-4 border-primary pl-4 py-2"
                data-testid={`entry-${entry.id}`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span 
                    className="text-sm text-muted-foreground"
                    data-testid={`entry-time-${entry.id}`}
                  >
                    {new Date(entry.date).toLocaleTimeString('fr-FR', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                  <span 
                    className="text-lg"
                    data-testid={`entry-emoji-${entry.id}`}
                  >
                    {moodToEmoji(entry.mood)}
                  </span>
                  <span 
                    className="text-sm font-medium"
                    data-testid={`entry-mood-${entry.id}`}
                  >
                    {entry.mood}/10
                  </span>
                </div>
                <p 
                  className="text-sm mb-2"
                  data-testid={`entry-text-${entry.id}`}
                >
                  {entry.text}
                </p>
                <p 
                  className="text-xs italic text-primary"
                  data-testid={`entry-quote-${entry.id}`}
                >
                  {getDailyQuote(new Date(entry.date))}
                </p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
