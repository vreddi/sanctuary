// Every feeling we support. Adding one here fails typecheck until it has art in components/Feeling/art.
export enum FeelingType {
  Sadness = 'sadness',
  // Not having felt authentic: playing a character for school or work.
  Masked = 'masked',
}

// How strongly a feeling is felt; each feeling's art draws one variant per level.
export enum FeelingIntensity {
  Light = 'light',
  Moderate = 'moderate',
  High = 'high',
}
