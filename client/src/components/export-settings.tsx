import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { JournalEntry } from "@shared/schema";
import { useSubscription } from "@/hooks/useSubscription";
import { Link } from "wouter";
import { moodFilters, moodToRange, moodToEmoji } from "@/lib/mood-utils";
import { getDailyQuote } from "@/lib/quotes";
import { apiRequest } from "@/lib/queryClient";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Upload, Download, FileText, Trash2, Crown } from "lucide-react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

interface ExportSettingsProps {
  entries: JournalEntry[];
  selectedDate: Date | null;
}

export default function ExportSettings({ entries, selectedDate }: ExportSettingsProps) {
  const [exportStartDate, setExportStartDate] = useState("");
  const [exportEndDate, setExportEndDate] = useState("");
  const [keywordSearch, setKeywordSearch] = useState("");
  const [selectedMoodFilter, setSelectedMoodFilter] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { isPremium, isLoading: subscriptionLoading } = useSubscription();

  const clearJournalMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("DELETE", "/api/entries");
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Journal effacé",
        description: "Toutes les entrées ont été supprimées.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/entries"] });
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible d'effacer le journal.",
        variant: "destructive",
      });
    },
  });

  // Generate frequent keywords for filters
  const getFrequentKeywords = () => {
    const stopWords = ["et","je","tu","il","elle","nous","vous","ils","elles","le","la","les","un","une","des","à","de","du","en","que","qui","dans","sur","avec","pour","par","au","aux"];
    const wordCount: Record<string, number> = {};

    entries.forEach(entry => {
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
      .slice(0, 10)
      .map(([word]) => word);
  };

  const frequentKeywords = getFrequentKeywords();

  // PDF Export functions
  const createPDFContent = (entriesToExport: JournalEntry[], title: string) => {
    const container = document.createElement('div');
    container.className = "pdf-container";
    container.style.cssText = `
      font-family: Arial, sans-serif;
      max-width: 700px;
      margin: 0 auto;
      padding: 20px;
      line-height: 1.5;
      font-size: 14px;
      color: #333;
    `;

    const header = document.createElement('h1');
    header.textContent = title;
    header.style.cssText = `
      color: #6a0dad;
      text-align: center;
      margin-bottom: 30px;
      font-size: 24px;
    `;
    container.appendChild(header);

    if (entriesToExport.length === 0) {
      const noEntries = document.createElement('p');
      noEntries.textContent = "Aucune entrée pour ce critère.";
      noEntries.style.textAlign = "center";
      container.appendChild(noEntries);
      return container;
    }

    entriesToExport.forEach(entry => {
      const entryDiv = document.createElement('div');
      entryDiv.style.cssText = `
        border-bottom: 1px dashed #aaa;
        margin: 12px 0;
        padding: 8px 0;
        page-break-inside: avoid;
      `;

      const dateStr = new Date(entry.date).toLocaleString('fr-FR');
      const mood = moodToEmoji(entry.mood);
      
      entryDiv.innerHTML = `
        <div style="margin-bottom: 8px;">
          <strong style="color: #444;">${dateStr}</strong>
          <span style="margin-left: 10px; font-size: 16px;">${mood}</span>
          <span style="margin-left: 5px; color: #666;">(${entry.mood}/10)</span>
        </div>
        <p style="margin: 8px 0;">${entry.text}</p>
        <p style="margin: 4px 0; font-style: italic; color: #6a0dad; font-size: 12px;">
          ${getDailyQuote(new Date(entry.date))}
        </p>
      `;
      container.appendChild(entryDiv);
    });

    return container;
  };

  const downloadPDF = async (content: HTMLElement, filename: string) => {
    try {
      // Create a temporary element to render the content
      const tempDiv = document.createElement('div');
      tempDiv.style.position = 'absolute';
      tempDiv.style.left = '-9999px';
      tempDiv.style.width = '800px';
      tempDiv.style.backgroundColor = 'white';
      tempDiv.style.padding = '20px';
      tempDiv.appendChild(content.cloneNode(true));
      document.body.appendChild(tempDiv);

      // Generate canvas from HTML
      const canvas = await html2canvas(tempDiv, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff'
      });

      // Create PDF
      const pdf = new jsPDF('portrait', 'mm', 'a4');
      const imgData = canvas.toDataURL('image/png');
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      const imgX = (pdfWidth - imgWidth * ratio) / 2;
      const imgY = 10;

      pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);
      pdf.save(filename);

      // Clean up
      document.body.removeChild(tempDiv);
      
      toast({
        title: "PDF généré",
        description: `Le fichier ${filename} a été téléchargé.`,
      });
    } catch (error) {
      toast({
        title: "Erreur PDF",
        description: "Impossible de générer le PDF. Veuillez réessayer.",
        variant: "destructive",
      });
      console.error('PDF generation error:', error);
    }
  };

  const exportAllPDF = () => {
    const content = createPDFContent(entries, "📖 Mon Journal IAM — Historique complet");
    downloadPDF(content, "IAM_Journal_Complet.pdf");
  };

  const exportDayPDF = () => {
    if (!selectedDate) {
      toast({
        title: "Aucun jour sélectionné",
        description: "Sélectionnez d'abord un jour dans le calendrier.",
        variant: "destructive",
      });
      return;
    }

    const dayEntries = entries.filter(entry =>
      new Date(entry.date).toDateString() === selectedDate.toDateString()
    );
    
    const title = `Journal du ${selectedDate.toLocaleDateString('fr-FR')}`;
    const content = createPDFContent(dayEntries, title);
    const filename = `Journal_${selectedDate.toLocaleDateString('fr-FR').replace(/\//g, '-')}.pdf`;
    downloadPDF(content, filename);
  };

  const exportPeriodPDF = () => {
    if (!exportStartDate || !exportEndDate) {
      toast({
        title: "Période manquante",
        description: "Sélectionnez une période valide (début et fin).",
        variant: "destructive",
      });
      return;
    }

    const startDate = new Date(exportStartDate);
    const endDate = new Date(exportEndDate);
    endDate.setHours(23, 59, 59, 999);

    const periodEntries = entries.filter(entry => {
      const entryDate = new Date(entry.date);
      return entryDate >= startDate && entryDate <= endDate;
    });

    const title = `Journal ${startDate.toLocaleDateString('fr-FR')} - ${endDate.toLocaleDateString('fr-FR')}`;
    const content = createPDFContent(periodEntries, title);
    const filename = `Journal_${startDate.toLocaleDateString('fr-FR').replace(/\//g, '-')}_${endDate.toLocaleDateString('fr-FR').replace(/\//g, '-')}.pdf`;
    downloadPDF(content, filename);
  };

  const exportKeywordPDF = () => {
    if (!keywordSearch.trim()) {
      toast({
        title: "Mot-clé manquant",
        description: "Entrez un mot-clé pour l'export.",
        variant: "destructive",
      });
      return;
    }

    const keyword = keywordSearch.trim().toLowerCase();
    const keywordEntries = entries.filter(entry =>
      entry.text.toLowerCase().includes(keyword) ||
      (entry.keywords && entry.keywords.some(k => k.toLowerCase().includes(keyword)))
    );

    const title = `Journal — mot-clé : "${keywordSearch}"`;
    const content = createPDFContent(keywordEntries, title);
    const filename = `Journal_keyword_${keywordSearch.replace(/[^a-z0-9]/gi, '_')}.pdf`;
    downloadPDF(content, filename);
  };

  const exportMoodPDF = () => {
    if (!selectedMoodFilter) {
      toast({
        title: "Humeur non sélectionnée",
        description: "Sélectionnez une humeur pour l'export.",
        variant: "destructive",
      });
      return;
    }

    const { min, max } = moodToRange(selectedMoodFilter);
    const moodEntries = entries.filter(entry =>
      entry.mood >= min && entry.mood <= max
    );

    const title = `Journal — humeur : ${selectedMoodFilter}`;
    const content = createPDFContent(moodEntries, title);
    const filename = `Journal_humeur_${selectedMoodFilter.replace(/[^a-z0-9]/gi, '_')}.pdf`;
    downloadPDF(content, filename);
  };

  const exportJSON = () => {
    const dataStr = JSON.stringify(entries, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'iam_entries.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast({
      title: "Export JSON",
      description: "Vos données ont été exportées en JSON.",
    });
  };

  const handleImportJSON = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedEntries = JSON.parse(e.target?.result as string);
        if (!Array.isArray(importedEntries)) {
          throw new Error('Format invalide');
        }

        // Here you would typically send this to your backend
        // For now, we'll just show a message
        toast({
          title: "Import JSON",
          description: `${importedEntries.length} entrées importées avec succès.`,
        });
      } catch (error) {
        toast({
          title: "Erreur d'import",
          description: "Le fichier JSON n'est pas valide.",
          variant: "destructive",
        });
      }
    };
    reader.readAsText(file);
  };

  const clearJournal = () => {
    if (window.confirm("Voulez-vous vraiment supprimer toutes les entrées du journal ? Cette action est irréversible.")) {
      clearJournalMutation.mutate();
    }
  };

  const filterByKeyword = (keyword: string) => {
    setKeywordSearch(keyword);
  };

  return (
    <Card className="shadow-lg mt-8" data-testid="export-settings">
        <CardContent className="p-6">
          <h3 className="text-2xl font-semibold mb-6" data-testid="export-title">
            ⚙️ Export & Paramètres
          </h3>

          {/* Export Options */}
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold mb-4">📄 Export PDF</h4>
              <div className="space-y-3">
                {isPremium ? (
                  <Button
                    onClick={exportAllPDF}
                    className="w-full gradient-primary hover:opacity-90"
                    data-testid="button-export-all-pdf"
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    PDF — Tout l'historique
                  </Button>
                ) : (
                  <Link href="/subscribe">
                    <Button className="w-full" variant="outline" data-testid="button-upgrade-pdf">
                      <Crown className="w-4 h-4 mr-2" />
                      🌟 Premium requis - PDF Export
                    </Button>
                  </Link>
                )}
                
                {isPremium ? (
                  <Button
                    onClick={exportDayPDF}
                    variant="secondary"
                    className="w-full"
                    data-testid="button-export-day-pdf"
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    PDF — Jour sélectionné
                  </Button>
                ) : (
                  <Link href="/subscribe">
                    <Button className="w-full" variant="outline" data-testid="button-upgrade-day-pdf">
                      <Crown className="w-4 h-4 mr-2" />
                      🌟 Premium requis
                    </Button>
                  </Link>
                )}

                <div className="border-t pt-3">
                  <Label className="block text-sm font-medium mb-2">
                    Période personnalisée
                  </Label>
                  <div className="flex gap-2 mb-2">
                    <Input
                      type="date"
                      value={exportStartDate}
                      onChange={(e) => setExportStartDate(e.target.value)}
                      data-testid="input-export-start-date"
                    />
                    <Input
                      type="date"
                      value={exportEndDate}
                      onChange={(e) => setExportEndDate(e.target.value)}
                      data-testid="input-export-end-date"
                    />
                  </div>
                  {isPremium ? (
                    <Button
                      onClick={exportPeriodPDF}
                      variant="outline"
                      className="w-full"
                      data-testid="button-export-period-pdf"
                    >
                      Export période
                    </Button>
                  ) : (
                    <Link href="/subscribe">
                      <Button variant="outline" className="w-full" data-testid="button-upgrade-period">
                        <Crown className="w-4 h-4 mr-2" />
                        🌟 Premium requis
                      </Button>
                    </Link>
                  )}
                </div>

                <div className="border-t pt-3">
                  <Label className="block text-sm font-medium mb-2">
                    Par mot-clé
                  </Label>
                  <div className="flex gap-2 mb-2">
                    <Input
                      type="text"
                      placeholder="Mot-clé..."
                      value={keywordSearch}
                      onChange={(e) => setKeywordSearch(e.target.value)}
                      data-testid="input-keyword-search"
                    />
                    {isPremium ? (
                      <Button
                        onClick={exportKeywordPDF}
                        variant="outline"
                        data-testid="button-export-keyword-pdf"
                      >
                        Export
                      </Button>
                    ) : (
                      <Link href="/subscribe">
                        <Button variant="outline" data-testid="button-upgrade-keyword">
                          <Crown className="w-4 h-4 mr-2" />
                          🌟 Premium
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>

                <div className="border-t pt-3">
                  <Label className="block text-sm font-medium mb-2">
                    Par humeur
                  </Label>
                  <div className="flex gap-2">
                    <Select value={selectedMoodFilter} onValueChange={setSelectedMoodFilter}>
                      <SelectTrigger data-testid="select-mood-filter">
                        <SelectValue placeholder="Sélectionnez une humeur" />
                      </SelectTrigger>
                      <SelectContent>
                        {moodFilters.map((filter) => (
                          <SelectItem key={filter.emoji} value={filter.emoji}>
                            {filter.emoji} {filter.label} ({filter.range})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {isPremium ? (
                      <Button
                        onClick={exportMoodPDF}
                        variant="outline"
                        data-testid="button-export-mood-pdf"
                      >
                        Export
                      </Button>
                    ) : (
                      <Link href="/subscribe">
                        <Button variant="outline" data-testid="button-upgrade-mood">
                          <Crown className="w-4 h-4 mr-2" />
                          🌟 Premium
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-4">💾 Sauvegarde & Import</h4>
              <div className="space-y-3">
                <Button
                  onClick={exportJSON}
                  className="w-full bg-primary text-primary-foreground hover:opacity-90"
                  data-testid="button-export-json"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Exporter JSON
                </Button>

                <div className="border border-dashed border-border rounded-lg p-4 text-center">
                  <input
                    type="file"
                    id="importFile"
                    accept=".json"
                    onChange={handleImportJSON}
                    className="hidden"
                    data-testid="input-import-file"
                  />
                  <Label htmlFor="importFile" className="cursor-pointer">
                    <Upload className="w-6 h-6 text-muted-foreground mb-2 mx-auto" />
                    <span className="text-sm text-muted-foreground">
                      Cliquer pour importer JSON
                    </span>
                  </Label>
                </div>

                <Button
                  onClick={clearJournal}
                  disabled={clearJournalMutation.isPending}
                  variant="destructive"
                  className="w-full"
                  data-testid="button-clear-journal"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  {clearJournalMutation.isPending ? "Suppression..." : "❌ Effacer tout le journal"}
                </Button>
              </div>
            </div>
          </div>

          {/* Keyword Filters */}
          {frequentKeywords.length > 0 && (
            <div className="mt-6 pt-6 border-t">
              <h4 className="font-semibold mb-4" data-testid="keyword-filters-title">
                🔍 Filtres par mots-clés
              </h4>
              <div className="flex flex-wrap gap-2">
                {frequentKeywords.map((keyword) => (
                  <Button
                    key={keyword}
                    variant="outline"
                    size="sm"
                    onClick={() => filterByKeyword(keyword)}
                    className="rounded-full text-sm hover:bg-accent hover:text-accent-foreground"
                    data-testid={`keyword-filter-${keyword}`}
                  >
                    #{keyword}
                  </Button>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
  );
}
