// Topic pages (/topics/ and /topics/<id>/): handbook pages grouped by the keywords
// people search for. The handbook is synced from HackMD and never hand-edited, so
// which page belongs to which topic lives in src/data/topics.yaml.
import yaml from "js-yaml";
import rawTopics from "../../data/topics.yaml?raw";
import { absoluteUrl } from "./index";

export interface Topic {
  id: string;
  name: string;
  alt: string[];
  /** Definition shown first on the page; also its meta description (70–160 chars). */
  def: string;
  /** Further reading: external pages, by their own titles. */
  further: { title: string; url: string }[];
  /** Handbook page ids (/handbook/<id>/). */
  pages: string[];
  /** Other pages on this site about the topic. */
  site?: string[];
}

export const TOPICS: Topic[] = (yaml.load(rawTopics) as { topics: Topic[] }).topics;

export const TOPICS_PATH = "/topics/";
export const topicPath = (id: string) => `/topics/${id}/`;
export const topicHeading = (t: Topic) => `什麼是${/^[A-Za-z]/.test(t.name) ? ` ${t.name}` : t.name}？`;

/** Topics a handbook page belongs to, in topic order. */
export function topicsOfPage(pageId: string): Topic[] {
  return TOPICS.filter((t) => t.pages.includes(pageId));
}

/** schema.org DefinedTerm for a topic, pointing at its page. */
export function definedTerm(t: Topic) {
  return {
    "@type": "DefinedTerm",
    "@id": `${absoluteUrl(topicPath(t.id))}#term`,
    name: t.name,
    alternateName: t.alt,
    description: t.def,
    url: absoluteUrl(topicPath(t.id)),
    inDefinedTermSet: `${absoluteUrl(TOPICS_PATH)}#set`,
  };
}

// Further reading per handbook page (src/data/handbook-further.yaml), shown under its topics.
import rawHandbookFurther from "../../data/handbook-further.yaml?raw";

export type FurtherLink = { title: string; url: string };
export const HANDBOOK_FURTHER = (yaml.load(rawHandbookFurther) ?? {}) as Record<string, FurtherLink[]>;
export const handbookFurther = (pageId: string): FurtherLink[] => HANDBOOK_FURTHER[pageId] ?? [];
