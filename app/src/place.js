// Where someone is in the app, and what Back returns to. Each step of their path has its own `keep`, so going back finds the page as it was left.
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { ScrollView } from 'react-native';

export const Place = createContext({ keep: {}, back: () => {} });
export const useBack = () => useContext(Place).back;

// The path is a list of steps, Home first.
export const TAB_IDS = ['home', 'times', 'events', 'donate', 'more'];
const isTab = step => TAB_IDS.includes(step.where), MOST = 30;
export const tabOf = trail => trail.findLast(isTab).where;
export function go(trail, step) {
  if (step.where === 'home') return [step]; // Home is the start, so there is nothing to go back to
  if (isTab(step) && step.what === undefined && tabOf(trail) === step.where) return trail.slice(0, trail.findLastIndex(isTab) + 1); // the tab they are already in: back to its first page
  const next = [...trail, step];
  return next.length > MOST ? [next[0], ...next.slice(1 - MOST)] : next;
}

// Like useState, but still there when someone comes back to the page.
export function useKept(name, first) {
  const { keep } = useContext(Place);
  const [v, set] = useState(() => (name in keep ? keep[name] : keep[name] = typeof first === 'function' ? first() : first));
  return [v, x => { keep[name] = x; set(x); }];
}

// A page can have steps of its own. While `undo` is given, Back does that and stays on the page.
export function useStep(undo) {
  const { keep } = useContext(Place);
  useEffect(() => { keep.undo = undo; return () => { keep.undo = null; }; });
}

// A page that scrolls, and comes back to the same place.
export function Scroll({ ref, ...p }) {
  const { keep } = useContext(Place), own = useRef(null), placed = useRef(!keep.y);
  return <ScrollView {...p} ref={r => { own.current = r; if (ref) ref.current = r; }} scrollEventThrottle={32}
    onScroll={e => { if (placed.current) keep.y = e.nativeEvent.contentOffset.y; }}
    onContentSizeChange={() => { if (!placed.current) { own.current?.scrollTo({ y: keep.y, animated: false }); placed.current = true; } }} />;
}
