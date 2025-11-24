import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import HeroSection from "@/components/HeroSection";
import PoemInput from "@/components/PoemInput";
import ExplanationCards from "@/components/ExplanationCards";
import AudioControls from "@/components/AudioControls";
import MyBook from "@/components/MyBook";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Star } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface Word {
  hindi: string;
  transliteration: string;
  meaning: string;
  emoji: string;
}

interface PoemExplanation {
  meaning: string;
  words: Word[];
  fun_sentence_hindi: string;
  fun_sentence_english: string;
  notes?: string;
}

const Index = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [explanation, setExplanation] = useState<PoemExplanation | null>(null);
  const [currentPoem, setCurrentPoem] = useState("");

  const handleSubmit = async (poem: string) => {
    setIsLoading(true);
    setCurrentPoem(poem);

    try {
      const { data, error } = await supabase.functions.invoke("explain-poem", {
        body: { poem },
      });

      if (error) {
        console.error("Error calling edge function:", error);
        toast({
          title: "Oops! 😢",
          description: "Could not explain the poem. Please try again!",
          variant: "destructive",
        });
        return;
      }

      if (data.error) {
        toast({
          title: "Notice 📢",
          description: data.message || "Please check your poem and try again.",
          variant: "destructive",
        });
        return;
      }

      setExplanation(data);
      toast({
        title: "Success! 🎉",
        description: "Your poem has been explained!",
      });
    } catch (error) {
      console.error("Error:", error);
      toast({
        title: "Error 😢",
        description: "Something went wrong. Please try again!",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = () => {
    if (!explanation) return;

    try {
      const saved = localStorage.getItem("little-hindi-explorer-saved");
      const items = saved ? JSON.parse(saved) : [];

      const newItem = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        snippet: currentPoem.substring(0, 50) + (currentPoem.length > 50 ? "..." : ""),
        data: explanation,
      };

      items.unshift(newItem);
      // Keep only last 20 items
      const limitedItems = items.slice(0, 20);
      localStorage.setItem("little-hindi-explorer-saved", JSON.stringify(limitedItems));

      toast({
        title: "Saved to My Book! ⭐",
        description: "You can find it in your saved poems.",
      });
    } catch (error) {
      console.error("Error saving:", error);
      toast({
        title: "Could not save 😢",
        description: "Please try again!",
        variant: "destructive",
      });
    }
  };

  const handleLoadItem = (data: any) => {
    setExplanation(data);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-6xl mx-auto px-4 py-8 md:py-12">
        <HeroSection />
        <PoemInput onSubmit={handleSubmit} isLoading={isLoading} />

        {explanation && (
          <>
            <div className="flex justify-center mb-6">
              <Button
                onClick={handleSave}
                variant="outline"
                size="lg"
                className="font-bold"
              >
                <Star className="mr-2 h-5 w-5" />
                ⭐ Save to My Book
              </Button>
            </div>

            <ExplanationCards
              meaning={explanation.meaning}
              words={explanation.words}
              funSentenceHindi={explanation.fun_sentence_hindi}
              funSentenceEnglish={explanation.fun_sentence_english}
              notes={explanation.notes}
            />

            <AudioControls
              hindiText={explanation.fun_sentence_hindi}
              englishText={explanation.fun_sentence_english}
            />
          </>
        )}

        <MyBook onLoadItem={handleLoadItem} />
        <Footer />
      </div>
    </div>
  );
};

export default Index;
