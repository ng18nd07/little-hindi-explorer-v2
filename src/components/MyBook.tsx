import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, ChevronUp, Trash2, BookOpen } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface SavedItem {
  id: string;
  timestamp: number;
  snippet: string;
  data: any;
}

interface MyBookProps {
  onLoadItem: (data: any) => void;
}

const MyBook = ({ onLoadItem }: MyBookProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [savedItems, setSavedItems] = useState<SavedItem[]>([]);

  useEffect(() => {
    loadSavedItems();
  }, []);

  const loadSavedItems = () => {
    try {
      const stored = localStorage.getItem("little-hindi-explorer-saved");
      if (stored) {
        setSavedItems(JSON.parse(stored));
      }
    } catch (error) {
      console.error("Error loading saved items:", error);
    }
  };

  const clearAll = () => {
    localStorage.removeItem("little-hindi-explorer-saved");
    setSavedItems([]);
    toast({
      title: "All cleared! 🧹",
      description: "Your saved poems have been removed.",
    });
  };

  const deleteItem = (id: string) => {
    const updated = savedItems.filter(item => item.id !== id);
    localStorage.setItem("little-hindi-explorer-saved", JSON.stringify(updated));
    setSavedItems(updated);
    toast({
      title: "Deleted! 🗑️",
      description: "Item removed from your book.",
    });
  };

  const loadItem = (item: SavedItem) => {
    onLoadItem(item.data);
    setIsOpen(false);
    toast({
      title: "Loaded! 📖",
      description: "Poem explanation loaded from your book.",
    });
  };

  return (
    <div className="w-full max-w-3xl mx-auto mb-8">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <Button variant="outline" size="lg" className="w-full text-lg font-bold">
            <BookOpen className="mr-2 h-5 w-5" />
            My Book ({savedItems.length})
            {isOpen ? (
              <ChevronUp className="ml-auto h-5 w-5" />
            ) : (
              <ChevronDown className="ml-auto h-5 w-5" />
            )}
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="mt-4">
          {savedItems.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center text-muted-foreground">
                <p className="text-lg">No saved poems yet! Save your favorites to read later. 📚</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              <div className="flex justify-end mb-2">
                <Button
                  onClick={clearAll}
                  variant="destructive"
                  size="sm"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Clear All
                </Button>
              </div>
              {savedItems.map((item) => (
                <Card key={item.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center justify-between">
                      <span className="flex-1 truncate">{item.snippet}</span>
                      <span className="text-xs text-muted-foreground ml-2">
                        {new Date(item.timestamp).toLocaleDateString()}
                      </span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex gap-2">
                    <Button
                      onClick={() => loadItem(item)}
                      variant="secondary"
                      size="sm"
                      className="flex-1"
                    >
                      Load
                    </Button>
                    <Button
                      onClick={() => deleteItem(item.id)}
                      variant="outline"
                      size="sm"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
};

export default MyBook;
