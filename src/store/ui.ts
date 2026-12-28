"use client";
import { create } from "zustand";
import type { UserEdits, Reservation, DocEntry, Activity } from "@/types";
import type { FieldGuideCategory, FieldGuideCity } from "@/data/fieldGuide";
import type { GuideCategory, GuideItem } from "@/data/dayGuide";
import { activities } from "@/data/activities";
import { hotelAnchors } from "@/constants";
import { autoPlotStops, buildPlannedStop, reflowPlannedOrder, type PlannedStop } from "@/utils/dayPlanner";

const EDITS_KEY = "wanderer_edits_v2";
const RESERVATIONS_KEY = "wanderer_reservations_v2";
const AI_KEY = "wanderer_ai_v2";
const PLANNED_KEY = "wanderer_planned_v1";

// Clear legacy v1 localStorage cache if present
if (typeof window !== "undefined") {
  try {
    if (localStorage.getItem("wanderer_edits_v1")) {
      localStorage.removeItem("wanderer_edits_v1");
      localStorage.removeItem("wanderer_reservations_v1");
      localStorage.removeItem("wanderer_ai_v1");
      localStorage.removeItem("wanderer_booked_v1");
    }
  } catch {}
}

export interface TravelStore {
  activeDay: number;
  editMode: boolean;
  phrasebookOpen: boolean;
  docsPageOpen: boolean;
  hotelsOpen: boolean;
  flightOpen: boolean;
  restaurantsOpen: boolean;
  activitiesOpen: boolean;
  bookingOpen: boolean;
  walletOpen: boolean;
  etiquetteOpen: boolean;
  currencyOpen: boolean;
  takkyubinOpen: boolean;
  offlineOpen: boolean;
  rainMode: boolean;
  jpyRate: number;
  storyDay: number | null;
  storyStep: number;
  openStory: (day: number) => void;
  closeStory: () => void;
  setStoryStep: (step: number) => void;
  aiPlannerOpen: boolean;
  aiSuggestions: Record<number, Activity[]>;
  toggleAIPlanner: () => void;
  toggleRainMode: () => void;
  toggleCurrency: () => void;
  toggleTakkyubin: () => void;
  setJpyRate: (rate: number) => void;
  addAiSuggestion: (day: number, act: Activity) => void;
  removeAiSuggestion: (day: number, idx: number) => void;
  clearAiSuggestions: (day: number) => void;
  userEdits: UserEdits;
  reservations: Record<number, Reservation>;
  documents: Record<number, DocEntry[]>;
  selectedActivity: { key: string; lat: number; lng: number } | null;
  hoveredActivityKey: string | null;
  doneActivities: Record<string, boolean>;
  fieldGuideOpen: boolean;
  fieldGuideCity: FieldGuideCity | "all";
  fieldGuideCategory: FieldGuideCategory | "all";
  showSavedPinsOnMap: boolean;
  focusedFieldSpot: { id: string; lat: number; lng: number } | null;
  openFieldGuide: (city?: FieldGuideCity | "all", category?: FieldGuideCategory | "all") => void;
  closeFieldGuide: () => void;
  setFieldGuideCity: (city: FieldGuideCity | "all") => void;
  setFieldGuideCategory: (cat: FieldGuideCategory | "all") => void;
  toggleSavedPinsOnMap: () => void;
  focusFieldSpot: (spot: { id: string; lat: number; lng: number } | null) => void;
  dayGuideCategory: GuideCategory | "all";
  showAreaPinsOnMap: boolean;
  hoveredGuideId: string | null;
  selectedGuideSpot: { id: string; lat: number; lng: number } | null;
  plannedStops: Record<number, PlannedStop[]>;
  setDayGuideCategory: (cat: GuideCategory | "all") => void;
  toggleAreaPinsOnMap: () => void;
  hoverGuideItem: (id: string | null) => void;
  selectGuideItem: (id: string, lat: number, lng: number) => void;
  togglePlannedStop: (day: number, item: GuideItem) => void;
  removePlannedStop: (day: number, guideId: string) => void;
  nudgePlannedStopTime: (day: number, guideId: string, deltaMins: number) => void;
  setPlannedStopTime: (day: number, guideId: string, startMins: number) => void;
  nudgePlannedStopDuration: (day: number, guideId: string, deltaMins: number) => void;
  movePlannedStop: (day: number, guideId: string, dir: "up" | "down") => void;
  reorderPlannedStops: (day: number, fromGuideId: string, toGuideId: string) => void;
  reflowDayPlan: (day: number) => void;
  autoPlotDayPlan: (day: number) => void;
  clearDayPlan: (day: number) => void;
  setActiveDay: (day: number) => void;
  toggleEditMode: () => void;
  togglePhrasebook: () => void;
  toggleDocsPage: () => void;
  toggleHotels: () => void;
  toggleFlight: () => void;
  toggleRestaurants: () => void;
  toggleActivities: () => void;
  toggleBooking: () => void;
  toggleWallet: () => void;
  toggleEtiquette: () => void;
  toggleOffline: () => void;
  closeAllModals: () => void;
  updateActivityEdit: (dayId: number, actIndex: number, field: "title" | "description", val: string) => void;
  updateNoteEdit: (dayId: number, actIndex: number, val: string) => void;
  updateMealEdit: (dayId: number, mealType: "breakfast" | "lunch" | "dinner", val: string) => void;
  updateReservation: (dayId: number, fields: Partial<Reservation>) => void;
  selectActivity: (key: string, lat: number, lng: number) => void;
  hoverActivity: (key: string | null) => void;
  toggleDone: (key: string) => void;
  addDocument: (dayId: number, entry: DocEntry) => void;
  removeDocument: (dayId: number, idx: number) => void;
}

function getLS<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try { return JSON.parse(localStorage.getItem(key) || "null") ?? fallback; } catch { return fallback; }
}

export const useStore = create<TravelStore>((set) => ({
  activeDay: 1,
  editMode: false,
  phrasebookOpen: false,
  docsPageOpen: false,
  hotelsOpen: false,
  flightOpen: false,
  restaurantsOpen: false,
  activitiesOpen: false,
  bookingOpen: false,
  walletOpen: false,
  etiquetteOpen: false,
  currencyOpen: false,
  takkyubinOpen: false,
  offlineOpen: false,
  rainMode: false,
  jpyRate: 155,
  storyDay: null,
  storyStep: 0,
  openStory: (day) => set(() => ({ storyDay: day, storyStep: 0 })),
  closeStory: () => set(() => ({ storyDay: null, storyStep: 0 })),
  setStoryStep: (step) => set(() => ({ storyStep: step })),
  userEdits: getLS(EDITS_KEY, { activities: {}, meals: {} }),
  reservations: getLS(RESERVATIONS_KEY, {}),
  documents: getLS("wanderer_docs_v1", {}),
  selectedActivity: null,
  hoveredActivityKey: null,
  doneActivities: getLS("wanderer_done_v1", {}),
  fieldGuideOpen: false,
  fieldGuideCity: "all",
  fieldGuideCategory: "all",
  showSavedPinsOnMap: false,
  focusedFieldSpot: null,
  openFieldGuide: (city = "all", category = "all") => set({
    fieldGuideOpen: true,
    fieldGuideCity: city,
    fieldGuideCategory: category,
  }),
  closeFieldGuide: () => set({ fieldGuideOpen: false }),
  setFieldGuideCity: (city) => set({ fieldGuideCity: city }),
  setFieldGuideCategory: (cat) => set({ fieldGuideCategory: cat }),
  toggleSavedPinsOnMap: () => set((s) => ({ showSavedPinsOnMap: !s.showSavedPinsOnMap, focusedFieldSpot: null })),
  focusFieldSpot: (spot) => set(() => spot
    ? { focusedFieldSpot: spot, showSavedPinsOnMap: true, selectedActivity: null, selectedGuideSpot: null }
    : { focusedFieldSpot: null }
  ),
  dayGuideCategory: "all",
  showAreaPinsOnMap: true,
  hoveredGuideId: null,
  selectedGuideSpot: null,
  plannedStops: getLS(PLANNED_KEY, {}),
  setDayGuideCategory: (cat) => set({ dayGuideCategory: cat }),
  toggleAreaPinsOnMap: () => set((s) => ({ showAreaPinsOnMap: !s.showAreaPinsOnMap, selectedGuideSpot: null })),
  hoverGuideItem: (id) => set({ hoveredGuideId: id }),
  selectGuideItem: (id, lat, lng) => set((s) => ({
    selectedActivity: null,
    focusedFieldSpot: null,
    showAreaPinsOnMap: true,
    selectedGuideSpot: s.selectedGuideSpot?.id === id ? null : { id, lat, lng },
  })),
  togglePlannedStop: (day, item) => set((state) => {
    const cur = state.plannedStops[day] || [];
    const exists = cur.some((s) => s.guideId === item.id);
    const updated = exists
      ? cur.filter((s) => s.guideId !== item.id)
      : [...cur, buildPlannedStop(item, cur, activities[day] || [], hotelAnchors[day] ?? undefined)].sort((a, b) => a.startMins - b.startMins);
    const next = { ...state.plannedStops, [day]: updated };
    if (typeof window !== "undefined") { try { localStorage.setItem(PLANNED_KEY, JSON.stringify(next)); } catch {} }
    return { plannedStops: next };
  }),
  removePlannedStop: (day, guideId) => set((state) => {
    const updated = (state.plannedStops[day] || []).filter((s) => s.guideId !== guideId);
    const next = { ...state.plannedStops, [day]: updated };
    if (typeof window !== "undefined") { try { localStorage.setItem(PLANNED_KEY, JSON.stringify(next)); } catch {} }
    return { plannedStops: next };
  }),
  nudgePlannedStopTime: (day, guideId, deltaMins) => set((state) => {
    const updated = (state.plannedStops[day] || [])
      .map((s) => s.guideId === guideId ? { ...s, startMins: Math.max(360, Math.min(1380, s.startMins + deltaMins)) } : s)
      .sort((a, b) => a.startMins - b.startMins);
    const next = { ...state.plannedStops, [day]: updated };
    if (typeof window !== "undefined") { try { localStorage.setItem(PLANNED_KEY, JSON.stringify(next)); } catch {} }
    return { plannedStops: next };
  }),
  setPlannedStopTime: (day, guideId, startMins) => set((state) => {
    const clamped = Math.max(360, Math.min(1380, startMins));
    const updated = (state.plannedStops[day] || [])
      .map((s) => s.guideId === guideId ? { ...s, startMins: clamped } : s)
      .sort((a, b) => a.startMins - b.startMins);
    const next = { ...state.plannedStops, [day]: updated };
    if (typeof window !== "undefined") { try { localStorage.setItem(PLANNED_KEY, JSON.stringify(next)); } catch {} }
    return { plannedStops: next };
  }),
  nudgePlannedStopDuration: (day, guideId, deltaMins) => set((state) => {
    const updated = (state.plannedStops[day] || [])
      .map((s) => s.guideId === guideId ? { ...s, durationMins: Math.max(30, Math.min(240, s.durationMins + deltaMins)) } : s);
    const next = { ...state.plannedStops, [day]: updated };
    if (typeof window !== "undefined") { try { localStorage.setItem(PLANNED_KEY, JSON.stringify(next)); } catch {} }
    return { plannedStops: next };
  }),
  movePlannedStop: (day, guideId, dir) => set((state) => {
    const cur = [...(state.plannedStops[day] || [])].sort((a, b) => a.startMins - b.startMins);
    const idx = cur.findIndex((s) => s.guideId === guideId);
    if (idx < 0) return {};
    const swapIdx = dir === "up" ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= cur.length) return {};
    const reordered = [...cur];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(swapIdx, 0, moved);
    const updated = reflowPlannedOrder(reordered, hotelAnchors[day] ?? undefined, activities[day] || []);
    const next = { ...state.plannedStops, [day]: updated };
    if (typeof window !== "undefined") { try { localStorage.setItem(PLANNED_KEY, JSON.stringify(next)); } catch {} }
    return { plannedStops: next };
  }),
  reorderPlannedStops: (day, fromGuideId, toGuideId) => set((state) => {
    if (fromGuideId === toGuideId) return {};
    const cur = [...(state.plannedStops[day] || [])].sort((a, b) => a.startMins - b.startMins);
    const fromIdx = cur.findIndex((s) => s.guideId === fromGuideId);
    const toIdx = cur.findIndex((s) => s.guideId === toGuideId);
    if (fromIdx < 0 || toIdx < 0) return {};
    const reordered = [...cur];
    const [moved] = reordered.splice(fromIdx, 1);
    reordered.splice(toIdx, 0, moved);
    const updated = reflowPlannedOrder(reordered, hotelAnchors[day] ?? undefined, activities[day] || []);
    const next = { ...state.plannedStops, [day]: updated };
    if (typeof window !== "undefined") { try { localStorage.setItem(PLANNED_KEY, JSON.stringify(next)); } catch {} }
    return { plannedStops: next };
  }),
  reflowDayPlan: (day) => set((state) => {
    const cur = [...(state.plannedStops[day] || [])].sort((a, b) => a.startMins - b.startMins);
    if (cur.length === 0) return {};
    const updated = reflowPlannedOrder(cur, hotelAnchors[day] ?? undefined, activities[day] || []);
    const next = { ...state.plannedStops, [day]: updated };
    if (typeof window !== "undefined") { try { localStorage.setItem(PLANNED_KEY, JSON.stringify(next)); } catch {} }
    return { plannedStops: next };
  }),
  autoPlotDayPlan: (day) => set((state) => {
    const cur = state.plannedStops[day] || [];
    if (cur.length === 0) return {};
    const plotted = autoPlotStops(cur, hotelAnchors[day] ?? undefined, activities[day] || []);
    const next = { ...state.plannedStops, [day]: plotted };
    if (typeof window !== "undefined") { try { localStorage.setItem(PLANNED_KEY, JSON.stringify(next)); } catch {} }
    return { plannedStops: next };
  }),
  clearDayPlan: (day) => set((state) => {
    const next = { ...state.plannedStops };
    delete next[day];
    if (typeof window !== "undefined") { try { localStorage.setItem(PLANNED_KEY, JSON.stringify(next)); } catch {} }
    return { plannedStops: next };
  }),
  aiPlannerOpen: false,
  aiSuggestions: getLS(AI_KEY, {}),
  toggleAIPlanner: () => set((s) => ({ aiPlannerOpen: !s.aiPlannerOpen })),
  toggleRainMode: () => set((s) => ({ rainMode: !s.rainMode })),
  toggleCurrency: () => set((s) => ({ currencyOpen: !s.currencyOpen })),
  toggleTakkyubin: () => set((s) => ({ takkyubinOpen: !s.takkyubinOpen })),
  setJpyRate: (rate) => set({ jpyRate: rate }),
  addAiSuggestion: (day, act) => set((state) => {
    const next = { ...state.aiSuggestions, [day]: [...(state.aiSuggestions[day] || []), act] };
    if (typeof window !== 'undefined') { try { localStorage.setItem(AI_KEY, JSON.stringify(next)); } catch {} }
    return { aiSuggestions: next };
  }),
  removeAiSuggestion: (day, idx) => set((state) => {
    const next = { ...state.aiSuggestions, [day]: (state.aiSuggestions[day] || []).filter((_, i) => i !== idx) };
    if (typeof window !== 'undefined') { try { localStorage.setItem(AI_KEY, JSON.stringify(next)); } catch {} }
    return { aiSuggestions: next };
  }),
  clearAiSuggestions: (day) => set((state) => {
    const next = { ...state.aiSuggestions }; delete next[day];
    if (typeof window !== 'undefined') { try { localStorage.setItem(AI_KEY, JSON.stringify(next)); } catch {} }
    return { aiSuggestions: next };
  }),
  setActiveDay: (day) => set({ activeDay: day, dayGuideCategory: "all", selectedActivity: null, selectedGuideSpot: null, focusedFieldSpot: null }),
  selectActivity: (key, lat, lng) => set((s) => ({ focusedFieldSpot: null, selectedGuideSpot: null, selectedActivity: s.selectedActivity?.key === key ? null : { key, lat, lng } })),
  hoverActivity: (key) => set({ hoveredActivityKey: key }),
  toggleDone: (key) => set((state) => {
    const next = { ...state.doneActivities, [key]: !state.doneActivities[key] };
    if (typeof window !== 'undefined') { try { localStorage.setItem("wanderer_done_v1", JSON.stringify(next)); } catch {} }
    return { doneActivities: next };
  }),
  addDocument: (dayId, entry) => set((state) => {
    const next = { ...state.documents };
    next[dayId] = [...(next[dayId] || []), entry];
    if (typeof window !== 'undefined') { try { localStorage.setItem("wanderer_docs_v1", JSON.stringify(next)); } catch {} }
    return { documents: next };
  }),
  removeDocument: (dayId, idx) => set((state) => {
    const next = { ...state.documents };
    next[dayId] = (next[dayId] || []).filter((_, i) => i !== idx);
    if (typeof window !== 'undefined') { try { localStorage.setItem("wanderer_docs_v1", JSON.stringify(next)); } catch {} }
    return { documents: next };
  }),
  toggleEditMode: () => set((state) => ({ editMode: !state.editMode })),
  togglePhrasebook: () => set((s) => ({ phrasebookOpen: !s.phrasebookOpen })),
  toggleDocsPage: () => set((s) => ({ docsPageOpen: !s.docsPageOpen })),
  toggleHotels: () => set((s) => ({ hotelsOpen: !s.hotelsOpen })),
  toggleFlight: () => set((s) => ({ flightOpen: !s.flightOpen })),
  toggleRestaurants: () => set((s) => ({ restaurantsOpen: !s.restaurantsOpen })),
  toggleActivities: () => set((s) => ({ activitiesOpen: !s.activitiesOpen })),
  toggleBooking: () => set((s) => ({ bookingOpen: !s.bookingOpen })),
  toggleWallet: () => set((s) => ({ walletOpen: !s.walletOpen })),
  toggleEtiquette: () => set((s) => ({ etiquetteOpen: !s.etiquetteOpen })),
  toggleOffline: () => set((s) => ({ offlineOpen: !s.offlineOpen })),
  closeAllModals: () => set({
    docsPageOpen: false,
    hotelsOpen: false,
    flightOpen: false,
    restaurantsOpen: false,
    activitiesOpen: false,
    bookingOpen: false,
    walletOpen: false,
    etiquetteOpen: false,
    currencyOpen: false,
    takkyubinOpen: false,
    fieldGuideOpen: false,
    offlineOpen: false,
    aiPlannerOpen: false,
  }),
  updateActivityEdit: (dayId, actIndex, field, val) => set((state) => {
    const nextEdits = { ...state.userEdits };
    const key = `${dayId}_${actIndex}`;
    if (!nextEdits.activities[key]) nextEdits.activities[key] = {};
    nextEdits.activities[key][field] = val;
    if (typeof window !== 'undefined') { try { localStorage.setItem(EDITS_KEY, JSON.stringify(nextEdits)); } catch {} }
    return { userEdits: nextEdits };
  }),
  updateNoteEdit: (dayId, actIndex, val) => set((state) => {
    const key = `${dayId}_${actIndex}`;
    const prev = state.userEdits.activities[key] || {};
    return { userEdits: { ...state.userEdits, activities: { ...state.userEdits.activities, [key]: { ...prev, note: val } } } };
  }),
  updateMealEdit: (dayId, mealType, val) => set((state) => {
    const nextEdits = { ...state.userEdits };
    const key = String(dayId);
    if (!nextEdits.meals[key]) nextEdits.meals[key] = {};
    nextEdits.meals[key][mealType] = val;
    if (typeof window !== 'undefined') { try { localStorage.setItem(EDITS_KEY, JSON.stringify(nextEdits)); } catch {} }
    return { userEdits: nextEdits };
  }),
  updateReservation: (dayId, fields) => set((state) => {
    const nextReservations = { ...state.reservations };
    nextReservations[dayId] = { ...nextReservations[dayId], ...fields };
    if (typeof window !== 'undefined') { try { localStorage.setItem(RESERVATIONS_KEY, JSON.stringify(nextReservations)); } catch {} }
    return { reservations: nextReservations };
  }),
}));
