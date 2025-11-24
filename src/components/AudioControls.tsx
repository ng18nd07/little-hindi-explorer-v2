import { Button } from "@/components/ui/button";
import { Volume2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface AudioControlsProps {
  hindiText: string;
  englishText: string;
}

const AudioControls = ({ hindiText, englishText }: AudioControlsProps) => {
  const speak = (text: string, lang: string, label: string) => {
    if (!window.speechSynthesis) {
      toast({
        title: "Audio not available 😢",
        description: "Your browser doesn't support audio playback.",
        variant: "destructive",
      });
      return;
    }

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 0.9; // Slightly slower for kids
    utterance.pitch = 1.1; // Slightly higher pitch for friendliness

    utterance.onerror = () => {
      toast({
        title: "Oops! 😅",
        description: `Could not play ${label} audio. Try again!`,
        variant: "destructive",
      });
    };

    window.speechSynthesis.speak(utterance);
  };

  if (!hindiText || !englishText) return null;

  return (
    <div className="flex flex-col sm:flex-row gap-4 mb-8 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-500">
      <Button
        onClick={() => speak(hindiText, "hi-IN", "Hindi")}
        variant="secondary"
        size="lg"
        className="flex-1 text-lg py-6 font-bold"
      >
        <Volume2 className="mr-2 h-5 w-5" />
        🔊 Listen in Hindi
      </Button>
      <Button
        onClick={() => speak(englishText, "en-US", "English")}
        variant="secondary"
        size="lg"
        className="flex-1 text-lg py-6 font-bold"
      >
        <Volume2 className="mr-2 h-5 w-5" />
        🔊 Listen in English
      </Button>
    </div>
  );
};

export default AudioControls;
