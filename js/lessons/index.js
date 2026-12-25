import ownership from "./m04.js";

export const lessonModules = [ownership];

export function findLesson(routeId) {
  for (const module of lessonModules) {
    for (const lesson of module.lessons) {
      if (`${module.id}-${lesson.id}` === routeId) {
        return { module, lesson };
      }
    }
  }
  return null;
}

export function lessonRouteId(module, lesson) {
  return `${module.id}-${lesson.id}`;
}
