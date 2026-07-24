export type Scenario = {
  id: string;
  title: string;
  emoji: string;
  description: string;
  prompt: string;
};

export const SCENARIOS: Scenario[] = [
  {
    id: 'greeting',
    title: 'Greeting a New Friend',
    emoji: '👋',
    description: 'Practice introducing yourself and making small talk.',
    prompt: 'The tutor plays a new friend you just met. Greet each other, exchange names, and make small talk.',
  },
  {
    id: 'restaurant',
    title: 'Ordering Food',
    emoji: '🍜',
    description: 'Order a meal at a restaurant.',
    prompt: 'The tutor plays a waiter/waitress at a restaurant. Help the learner order food and drinks.',
  },
  {
    id: 'directions',
    title: 'Asking for Directions',
    emoji: '🗺️',
    description: "Ask someone how to get somewhere.",
    prompt: 'The tutor plays a helpful local. The learner is lost and asks for directions to a nearby place.',
  },
  {
    id: 'shopping',
    title: 'Shopping at a Market',
    emoji: '🛍️',
    description: 'Ask about prices and buy something.',
    prompt: 'The tutor plays a market vendor. Help the learner ask about items and prices, and make a purchase.',
  },
  {
    id: 'weather',
    title: 'Talking About the Weather',
    emoji: '☀️',
    description: 'Chat about today’s weather.',
    prompt: 'The tutor makes casual small talk about the weather and plans for the day.',
  },
];

export function getScenario(id: string): Scenario | undefined {
  return SCENARIOS.find((s) => s.id === id);
}
