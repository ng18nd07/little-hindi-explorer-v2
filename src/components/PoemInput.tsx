import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface PoemInputProps {
  onSubmit: (poem: string) => void;
  isLoading: boolean;
}

const PoemInput = ({ onSubmit, isLoading }: PoemInputProps) => {
  const [poem, setPoem] = useState("");

  const handleSubmit = () => {
    const trimmedPoem = poem.trim();
    const lineCount = trimmedPoem.split("\n").filter(line => line.trim()).length;

    if (!trimmedPoem) {
      toast({
        title: "Oops! 😅",
        description: "Please paste a Hindi poem first!",
        variant: "destructive",
      });
      return;
    }

    if (trimmedPoem.length > 2000) {
      toast({
        title: "Poem is too long! 📏",
        description: "Please paste a shorter poem (max 2000 characters).",
        variant: "destructive",
      });
      return;
    }

    if (lineCount > 8) {
      toast({
        title: "Too many lines! 📝",
        description: "Please paste a poem with 1-8 lines for best results.",
        variant: "destructive",
      });
      return;
    }

    onSubmit(trimmedPoem);
  };

  return (
    <div className="w-full max-w-3xl mx-auto mb-8 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-150">
      <Textarea
        value={poem}
        onChange={(e) => setPoem(e.target.value)}
        placeholder="Paste your Hindi poem here (1–8 lines)… 📜"
        className="min-h-[200px] text-lg p-4 mb-4 resize-none border-2 border-border focus:border-primary transition-colors"
        disabled={isLoading}
      />
      <Button
        onClick={handleSubmit}
        disabled={isLoading}
        size="lg"
        className="w-full text-xl py-6 font-bold"
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-6 w-6 animate-spin" />
            Explaining...
          </>
        ) : (
          "Explain for Kid 🌟"
        )}
      </Button>
    </div>
  );
};

export default PoemInput;
