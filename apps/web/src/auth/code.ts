export const CODE_LENGTH = 6;

// What the code box keeps of whatever was typed or pasted ("481 516", "Your code: 481516").
export const digits = (input: string) =>
  input.replace(/\D/g, '').slice(0, CODE_LENGTH);
