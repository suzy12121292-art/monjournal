import { useState, useRef, useCallback } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { createSpeechRecognition, isSpeechRecognitionSupported, type SpeechRecognition } from "@/lib/speech";
import { moodToEmoji } from "@/lib/mood-utils";
import { Mic, MicOff, Save } from "lucide-react";

interface VoiceRecorderProps {
  onEntrySaved: () => void;
}

export default function VoiceRecorder({ onEntrySaved }: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [finalTranscript, setFinalTranscript] = useState("");
  const [mood, setMood] = useState([5]);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const saveMutation = useMutation({
    mutationFn: async (data: { text: string; mood: number }) => {
      const response = await apiRequest("POST", "/api/entries", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Entrée enregistrée ✅",
        description: "Votre entrée de journal a été sauvegardée avec succès.",
      });
      setTranscript("");
      setFinalTranscript("");
      setMood([5]);
      queryClient.invalidateQueries({ queryKey: ["/api/entries"] });
      onEntrySaved();
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible d'enregistrer l'entrée. Veuillez réessayer.",
        variant: "destructive",
      });
    },
  });

  const startRecording = useCallback(() => {
    if (!isSpeechRecognitionSupported()) {
      toast({
        title: "Non supporté",
        description: "Votre navigateur ne supporte pas la reconnaissance vocale.",
        variant: "destructive",
      });
      return;
    }

    const recognition = createSpeechRecognition();
    if (!recognition) return;

    recognition.lang = "fr-FR";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onstart = () => {
      setIsRecording(true);
      setTranscript("");
      setFinalTranscript("");
    };

    recognition.onresult = (event) => {
      let interim = "";
      let final = "";
      
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const transcript = result[0].transcript;
        
        if (result.isFinal) {
          final += transcript + " ";
        } else {
          interim += transcript;
        }
      }
      
      if (final) {
        setFinalTranscript(prev => prev + final);
      }
      setTranscript(finalTranscript + final + interim);
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event);
      toast({
        title: "Erreur de reconnaissance",
        description: "Une erreur est survenue lors de la reconnaissance vocale.",
        variant: "destructive",
      });
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
  }, [finalTranscript, toast]);

  const stopRecording = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setIsRecording(false);
  }, []);

  const handleSave = () => {
    const text = (finalTranscript + transcript).trim();
    if (!text) {
      toast({
        title: "Pas de contenu",
        description: "Parlez d'abord, puis enregistrez votre entrée.",
        variant: "destructive",
      });
      return;
    }

    saveMutation.mutate({ text, mood: mood[0] });
  };

  return (
    <Card className="mb-8 shadow-lg" data-testid="voice-recorder">
      <CardContent className="p-6">
        <h2 className="text-2xl font-semibold text-center mb-6" data-testid="recorder-title">
          📝 Nouvelle entrée
        </h2>

        {/* Recording Controls */}
        <div className="flex justify-center gap-4 mb-6">
          {!isRecording ? (
            <Button
              onClick={startRecording}
              className="gradient-primary px-6 py-3 hover:opacity-90"
              data-testid="button-start-recording"
            >
              <Mic className="w-4 h-4 mr-2" />
              Démarrer dictée
            </Button>
          ) : (
            <Button
              onClick={stopRecording}
              variant="destructive"
              className="px-6 py-3 recording-pulse"
              data-testid="button-stop-recording"
            >
              <MicOff className="w-4 h-4 mr-2" />
              Arrêter
            </Button>
          )}
        </div>

        {/* Mood Selector */}
        <div className="text-center mb-6">
          <Label className="block text-sm font-medium mb-3" data-testid="label-mood">
            Humeur (1-10)
          </Label>
          <div className="flex items-center justify-center gap-4">
            <div className="w-32">
              <Slider
                value={mood}
                onValueChange={setMood}
                max={10}
                min={1}
                step={1}
                data-testid="slider-mood"
              />
            </div>
            <div className="flex items-center gap-2 ml-4">
              <span className="text-2xl mood-emoji" data-testid="text-mood-emoji">
                {moodToEmoji(mood[0])}
              </span>
              <span className="text-sm font-medium" data-testid="text-mood-value">
                {mood[0]}
              </span>
            </div>
          </div>
        </div>

        {/* Transcription Area */}
        <div 
          className="bg-muted rounded-lg p-4 min-h-[120px] font-mono text-sm border mb-6"
          data-testid="transcription-area"
        >
          {transcript || finalTranscript ? (
            <div className="whitespace-pre-wrap" data-testid="text-transcript">
              {finalTranscript}
              {transcript.substring(finalTranscript.length)}
            </div>
          ) : (
            <div className="text-muted-foreground" data-testid="text-placeholder">
              {isRecording ? "Écoute en cours..." : "Transcription apparaîtra ici..."}
            </div>
          )}
        </div>

        {/* Save Button */}
        <div className="text-center">
          <Button
            onClick={handleSave}
            disabled={saveMutation.isPending || (!transcript && !finalTranscript)}
            className="gradient-primary px-8 py-3 hover:opacity-90"
            data-testid="button-save-entry"
          >
            <Save className="w-4 h-4 mr-2" />
            {saveMutation.isPending ? "Enregistrement..." : "💾 Enregistrer l'entrée"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
