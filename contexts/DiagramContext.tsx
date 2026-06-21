import React, { createContext, useState, useCallback, useEffect } from "react";
import * as SecureStore from "expo-secure-store";

export interface DiagramItem {
  id: string;
  title: string;
  category: string;
  idea: string;
  createdAt: string;
  colorScheme?: string;
  nodes: any[];
  edges: any[];
  canvasWidth: number;
  canvasHeight: number;
}

interface DiagramContextType {
  diagrams: DiagramItem[];
  addDiagram: (item: Omit<DiagramItem, "id" | "createdAt">) => void;
  saveDiagram: (item: DiagramItem) => void;
  deleteDiagram: (id: string) => void;
}

export const DiagramContext = createContext<DiagramContextType>({
  diagrams: [],
  addDiagram: () => {},
  saveDiagram: () => {},
  deleteDiagram: () => {},
});

const STORAGE_KEY = "zooma_local_diagrams";

const SAMPLE_DIAGRAMS: DiagramItem[] = [
  {
    id: "1",
    title: "User Auth Flow",
    category: "Flowchart",
    idea: "A login flow for a mobile app with email and social auth",
    createdAt: "2025-01-15T10:30:00Z",
    colorScheme: "default",
    canvasWidth: 520,
    canvasHeight: 400,
    nodes: [
      { id: "start", label: "●", x: 232, y: 50, width: 56, height: 56, shape: "ellipse", color: "#1F2937", textColor: "#FFFFFF" },
      { id: "step_0", label: "Enter Credentials", x: 140, y: 140, width: 240, height: 55, shape: "rounded", color: "#6366F1", textColor: "#FFFFFF" },
      { id: "step_1", label: "Verify Email", x: 140, y: 230, width: 240, height: 55, shape: "rounded", color: "#6366F1", textColor: "#FFFFFF" },
      { id: "end", label: "◉", x: 232, y: 320, width: 56, height: 56, shape: "ellipse", color: "#1F2937", textColor: "#FFFFFF" }
    ],
    edges: [
      { id: "e_0", from: "start", to: "step_0", arrowHead: "filled", style: { color: "#4F46E5", strokeWidth: 2 } },
      { id: "e_1", from: "step_0", to: "step_1", arrowHead: "filled", style: { color: "#4F46E5", strokeWidth: 2 } },
      { id: "e_end", from: "step_1", to: "end", arrowHead: "filled", style: { color: "#4F46E5", strokeWidth: 2 } }
    ]
  }
];

export function DiagramProvider({ children }: { children: React.ReactNode }) {
  const [diagrams, setDiagrams] = useState<DiagramItem[]>([]);

  // Load from local storage on mount
  useEffect(() => {
    async function loadLocalDiagrams() {
      try {
        const stored = await SecureStore.getItemAsync(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          setDiagrams(parsed);
        } else {
          setDiagrams(SAMPLE_DIAGRAMS);
        }
      } catch (err) {
        console.warn("[DiagramContext] Failed to load local diagrams:", err);
        setDiagrams(SAMPLE_DIAGRAMS);
      }
    }
    loadLocalDiagrams();
  }, []);

  const saveToStore = async (updated: DiagramItem[]) => {
    try {
      await SecureStore.setItemAsync(STORAGE_KEY, JSON.stringify(updated));
    } catch (err) {
      console.warn("[DiagramContext] Failed to save diagrams locally:", err);
    }
  };

  const addDiagram = useCallback((item: Omit<DiagramItem, "id" | "createdAt">) => {
    const newDiagram: DiagramItem = {
      ...item,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    console.log("[DiagramContext] addDiagram:", newDiagram.title, newDiagram.category);
    setDiagrams(prev => {
      const next = [newDiagram, ...prev];
      saveToStore(next);
      return next;
    });
  }, []);

  const saveDiagram = useCallback((item: DiagramItem) => {
    console.log("[DiagramContext] saveDiagram:", item.id, item.title);
    setDiagrams(prev => {
      const exists = prev.some(d => d.id === item.id);
      let next: DiagramItem[];
      if (exists) {
        next = prev.map(d => d.id === item.id ? item : d);
      } else {
        next = [item, ...prev];
      }
      saveToStore(next);
      return next;
    });
  }, []);

  const deleteDiagram = useCallback((id: string) => {
    console.log("[DiagramContext] deleteDiagram:", id);
    setDiagrams(prev => {
      const next = prev.filter(d => d.id !== id);
      saveToStore(next);
      return next;
    });
  }, []);

  return (
    <DiagramContext.Provider value={{ diagrams, addDiagram, saveDiagram, deleteDiagram }}>
      {children}
    </DiagramContext.Provider>
  );
}
