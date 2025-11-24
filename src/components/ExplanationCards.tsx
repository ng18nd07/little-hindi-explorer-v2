import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Word {
  hindi: string;
  transliteration: string;
  meaning: string;
  emoji: string;
}

interface ExplanationCardsProps {
  meaning?: string;
  words?: Word[];
  funSentenceHindi?: string;
  funSentenceEnglish?: string;
  notes?: string;
}

const ExplanationCards = ({
  meaning,
  words,
  funSentenceHindi,
  funSentenceEnglish,
  notes,
}: ExplanationCardsProps) => {
  if (!meaning) return null;

  return (
    <div className="grid gap-6 mb-8 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-300">
      {/* Meaning Card */}
      <Card className="border-2 border-primary/20 shadow-lg">
        <CardHeader className="bg-primary/10">
          <CardTitle className="text-2xl text-primary flex items-center gap-2">
            <span>💡</span>
            <span>Meaning</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <p className="text-lg leading-relaxed">{meaning}</p>
        </CardContent>
      </Card>

      {/* Words to Learn Card */}
      {words && words.length > 0 && (
        <Card className="border-2 border-secondary/20 shadow-lg">
          <CardHeader className="bg-secondary/10">
            <CardTitle className="text-2xl text-secondary flex items-center gap-2">
              <span>📚</span>
              <span>Words to Learn</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-4">
              {words.map((word, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 p-3 rounded-lg bg-secondary/5 hover:bg-secondary/10 transition-colors"
                >
                  <span className="text-3xl">{word.emoji}</span>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-baseline gap-2 mb-1">
                      <span className="text-2xl font-bold">{word.hindi}</span>
                      <span className="text-lg text-muted-foreground italic">
                        ({word.transliteration})
                      </span>
                    </div>
                    <p className="text-lg">{word.meaning}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Fun Sentence Card */}
      {funSentenceHindi && funSentenceEnglish && (
        <Card className="border-2 border-accent/20 shadow-lg">
          <CardHeader className="bg-accent/10">
            <CardTitle className="text-2xl text-accent flex items-center gap-2">
              <span>🎉</span>
              <span>Fun Sentence to Practice</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <div className="p-4 bg-accent/5 rounded-lg">
              <p className="text-xl font-semibold mb-2 text-accent">Hindi:</p>
              <p className="text-2xl">{funSentenceHindi}</p>
            </div>
            <div className="p-4 bg-accent/5 rounded-lg">
              <p className="text-xl font-semibold mb-2 text-accent">English:</p>
              <p className="text-xl">{funSentenceEnglish}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Optional Notes for Parents */}
      {notes && (
        <Card className="border-2 border-warning/20 shadow-lg">
          <CardHeader className="bg-warning/10">
            <CardTitle className="text-xl text-warning flex items-center gap-2">
              <span>👨‍👩‍👧</span>
              <span>Note for Parents</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <p className="text-base">{notes}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ExplanationCards;
