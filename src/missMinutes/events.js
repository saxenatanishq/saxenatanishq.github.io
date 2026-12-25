// Make Miss Minutes hop from anywhere (e.g. her app on the TemPad).
export const MM_POKE_EVENT = "site:miss-minutes-poke";

export const pokeMissMinutes = () => window.dispatchEvent(new Event(MM_POKE_EVENT));
