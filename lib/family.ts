/* Demo family for the "who are you caring for" switcher (made-up people). The choice is kept on this phone. */
export const FAMILY = [
  { id: "amma", init: "আ", initEn: "M", bn: "আম্মা", en: "Mother", age: 62 },
  { id: "abba", init: "আব্বা", initEn: "F", bn: "আব্বা", en: "Father", age: 68 },
  { id: "me", init: "ত", initEn: "T", bn: "নিজে (তানভীর)", en: "Me (Tanvir)", age: 29 },
  { id: "child", init: "শি", initEn: "C", bn: "সন্তান (রিয়া)", en: "Child (Ria)", age: 6 },
];
export type FamilyMember = (typeof FAMILY)[number];
export const FOR_KEY = "sustho-for";

/** Save who the app is being used for and tell open screens (home header) to update. */
export function setCaringFor(id: string) {
  localStorage.setItem(FOR_KEY, id);
  window.dispatchEvent(new Event(FOR_KEY));
}
