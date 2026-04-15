import { Layers, Library, MessageSquare, Volume2 } from 'lucide-react'

export const FEATURE_METADATA: Record<string, { label: string; icon: any; description: string }> = {
  maxCardsPerDay: {
    label: 'Max Cards Per Day',
    icon: Layers,
    description: 'Number of new cards a user can study per day.'
  },
  maxCardsLifetime: {
    label: 'Max Cards Lifetime',
    icon: Library,
    description: 'Total number of cards a user can have in their library.'
  },
  maxUserSentencesPerCard: {
    label: 'Max Sentences Per Card',
    icon: MessageSquare,
    description: 'Limit on custom sentences per flashcard.'
  },
  maxAudioPerMonth: {
    label: 'Max Audio Per Month',
    icon: Volume2,
    description: 'Number of AI audio generations allowed per month.'
  }
}
