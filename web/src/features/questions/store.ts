import { create } from "zustand";
import type { Question } from "../../types";

export const MAX_QUESTIONS = 6;

const SAMPLE_QUESTIONS: Question[] = [
  {
    id: "q1",
    title: "Revenue & profit by region",
    description: "Compare total revenue and profit by region as a clustered column chart.",
  },
  {
    id: "q2",
    title: "Monthly revenue & profit combo",
    description: "Show monthly revenue as bars and monthly profit as a line combo chart.",
  },
  {
    id: "q3",
    title: "Revenue share by product category",
    description: "Join sales and products to show each category's share as a donut chart.",
  },
  {
    id: "q4",
    title: "Top 8 products by revenue",
    description: "Join sales and products and rank top 8 product names as a horizontal bar chart.",
  },
  {
    id: "q5",
    title: "Revenue by customer segment",
    description: "Join sales and customers to compare total revenue across segments as a treemap.",
  },
  {
    id: "q6",
    title: "Total revenue overall",
    description: "Single KPI card showing overall total revenue across all orders.",
  },
];

type QuestionStore = {
  questions: Question[];
  add: () => void;
  remove: (id: string) => void;
  update: (id: string, patch: Partial<Question>) => void;
  fillQuickPrompt: (title: string, description: string) => void;
  loadSampleQuestions: () => void;
  reset: () => void;
};

export const useQuestions = create<QuestionStore>((set) => ({
  questions: [
    { id: "q1", title: "", description: "" },
    { id: "q2", title: "", description: "" },
  ],
  add: () =>
    set((s) => {
      if (s.questions.length >= MAX_QUESTIONS) return s;
      const nextNum = s.questions.length + 1;
      return {
        questions: [
          ...s.questions,
          { id: `q${Date.now()}_${nextNum}`, title: "", description: "" },
        ],
      };
    }),
  remove: (id) =>
    set((s) =>
      s.questions.length <= 1
        ? s
        : { questions: s.questions.filter((q) => q.id !== id) }
    ),
  update: (id, patch) =>
    set((s) => ({
      questions: s.questions.map((q) => (q.id === id ? { ...q, ...patch } : q)),
    })),
  fillQuickPrompt: (title, description) =>
    set((s) => {
      const emptyIdx = s.questions.findIndex((q) => q.title.trim() === "");
      if (emptyIdx >= 0) {
        return {
          questions: s.questions.map((q, i) =>
            i === emptyIdx ? { ...q, title, description } : q
          ),
        };
      }
      if (s.questions.length < MAX_QUESTIONS) {
        return {
          questions: [
            ...s.questions,
            { id: `q${Date.now()}_${s.questions.length + 1}`, title, description },
          ],
        };
      }
      return s;
    }),
  loadSampleQuestions: () => set({ questions: SAMPLE_QUESTIONS }),
  reset: () =>
    set({
      questions: [
        { id: "q1", title: "", description: "" },
        { id: "q2", title: "", description: "" },
      ],
    }),
}));
