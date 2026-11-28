// 34 talent themes and the four domains of the strengths model.
// Domain membership follows the official CliftonStrengths grouping
// (fixed in v1: Activator → Influencing, Adaptability → Relationship Building).

export type DomainId = 'executing' | 'influencing' | 'relationship' | 'strategic';

export interface Domain {
  id: DomainId;
  /** English key used in reports */
  key: 'Executing' | 'Influencing' | 'Relationship Building' | 'Strategic Thinking';
  /** Display name (English, as in the official model) */
  name: string;
  /** One-line explanation */
  summary: string;
}

export interface Theme {
  /** Name exactly as in the official report, e.g. "Self-Assurance" */
  name: string;
  domain: DomainId;
  description: string;
}

export const DOMAINS: readonly Domain[] = [
  { id: 'executing', key: 'Executing', name: 'Executing', summary: 'Make things happen: plan, follow through and get it done.' },
  { id: 'influencing', key: 'Influencing', name: 'Influencing', summary: 'Take charge, speak up and help the team be heard.' },
  { id: 'relationship', key: 'Relationship Building', name: 'Relationship Building', summary: 'Hold the team together and make it more than the sum of its parts.' },
  { id: 'strategic', key: 'Strategic Thinking', name: 'Strategic Thinking', summary: 'Absorb and analyse information to make better decisions.' },
] as const;

// Order matters: it is the alphabetical order of the legacy engine and
// defines tie-breaking when two themes have the same score.
export const THEMES: readonly Theme[] = [
  { name: 'Achiever', domain: 'executing', description: 'Runs on drive and stamina. Feels best after a day of real, finished work.' },
  { name: 'Activator', domain: 'influencing', description: 'Turns ideas into action. Would rather start now than talk for another week.' },
  { name: 'Adaptability', domain: 'relationship', description: 'Lives in the moment and stays calm when plans change at the last minute.' },
  { name: 'Analytical', domain: 'strategic', description: 'Looks for causes and evidence. Breaks a situation into parts and tests the logic.' },
  { name: 'Arranger', domain: 'executing', description: 'Organises people and resources into the most productive combination.' },
  { name: 'Belief', domain: 'executing', description: 'Guided by core values that give work a clear sense of purpose.' },
  { name: 'Command', domain: 'influencing', description: 'Takes charge, speaks up and is not afraid to make the hard call.' },
  { name: 'Communication', domain: 'influencing', description: 'Puts thoughts into words easily — a natural storyteller and presenter.' },
  { name: 'Competition', domain: 'influencing', description: 'Measures progress against others and plays to win.' },
  { name: 'Connectedness', domain: 'relationship', description: 'Believes everything happens for a reason and that we are all linked.' },
  { name: 'Consistency', domain: 'executing', description: 'Treats everyone the same and values clear, fair rules.' },
  { name: 'Context', domain: 'strategic', description: 'Understands the present by learning how things came to be.' },
  { name: 'Deliberative', domain: 'executing', description: 'Thinks decisions through carefully and spots risks before others do.' },
  { name: 'Developer', domain: 'relationship', description: 'Sees potential in people and enjoys every small step of their growth.' },
  { name: 'Discipline', domain: 'executing', description: 'Loves routine, structure and order — and builds them where they are missing.' },
  { name: 'Empathy', domain: 'relationship', description: 'Senses how others feel and can see the world through their eyes.' },
  { name: 'Focus', domain: 'executing', description: 'Sets a direction, prioritises and stays on course.' },
  { name: 'Futuristic', domain: 'strategic', description: 'Inspired by what could be — and inspires others with that picture.' },
  { name: 'Harmony', domain: 'relationship', description: 'Looks for agreement and common ground instead of conflict.' },
  { name: 'Ideation', domain: 'strategic', description: 'Fascinated by ideas and finds links between things that seem unrelated.' },
  { name: 'Includer', domain: 'relationship', description: 'Notices who is left out and makes them part of the group.' },
  { name: 'Individualization', domain: 'relationship', description: 'Sees what makes each person unique and how to work with them.' },
  { name: 'Input', domain: 'strategic', description: 'Curious and collects facts, ideas and resources for later.' },
  { name: 'Intellection', domain: 'strategic', description: 'Enjoys thinking, reflection and deep conversations.' },
  { name: 'Learner', domain: 'strategic', description: 'Loves the process of learning itself and keeps growing.' },
  { name: 'Maximizer', domain: 'influencing', description: 'Turns good into excellent by building on strengths.' },
  { name: 'Positivity', domain: 'relationship', description: 'Brings energy and enthusiasm that lift the whole room.' },
  { name: 'Relator', domain: 'relationship', description: 'Values close, trusting relationships and working with people they know well.' },
  { name: 'Responsibility', domain: 'executing', description: 'Keeps every promise and owns the result to the end.' },
  { name: 'Restorative', domain: 'executing', description: 'Loves solving problems — finds what is broken and fixes it.' },
  { name: 'Self-Assurance', domain: 'influencing', description: 'Trusts their own judgement and inner compass.' },
  { name: 'Significance', domain: 'influencing', description: 'Wants their contribution to be visible and to matter to others.' },
  { name: 'Strategic', domain: 'strategic', description: 'Quickly sees patterns and alternative paths and picks the best one.' },
  { name: 'Woo', domain: 'influencing', description: 'Loves meeting new people and winning them over.' },
] as const;

export const THEME_NAMES: readonly string[] = THEMES.map((t) => t.name);

const byName = new Map(THEMES.map((t) => [t.name, t]));

export function getTheme(name: string): Theme | undefined {
  return byName.get(name);
}

export function getDomain(id: DomainId): Domain {
  const d = DOMAINS.find((x) => x.id === id);
  if (!d) throw new Error(`Unknown domain: ${id}`);
  return d;
}

export function themesOf(domain: DomainId): Theme[] {
  return THEMES.filter((t) => t.domain === domain);
}
