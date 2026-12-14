// Rounds a monetary value to two decimal places
export const roundMoney = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100