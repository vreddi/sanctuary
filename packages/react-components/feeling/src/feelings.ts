// Every feeling we support. Adding one here fails typecheck until it has art in components/Feeling/components.
export enum FeelingType {
  Sadness = 'sadness',
  // Not having felt authentic: playing a character for school or work.
  Masked = 'masked',
  Happiness = 'happiness',
  Mischievous = 'mischievous',
  Angry = 'angry',
  // On a dark path, and it feels good.
  Villain = 'villain',
  Focused = 'focused',
  // Did right by someone else.
  Hero = 'hero',
  // Faced my own fear: shaky, but standing.
  Brave = 'brave',
  Anxious = 'anxious',
  // I earned this.
  Proud = 'proud',
  // Showing who I really am, and still not being seen.
  Misunderstood = 'misunderstood',
  Lonely = 'lonely',
  // Close to the people around me.
  Connected = 'connected',
  Calm = 'calm',
  Tired = 'tired',
}

// How strongly a feeling is felt; each feeling's art draws one variant per level.
export enum FeelingIntensity {
  Light = 'light',
  Moderate = 'moderate',
  High = 'high',
}
