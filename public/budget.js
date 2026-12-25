// A full day uses the per-person estimate for each traveller.
function stayBudget(dailyCost, travellers, total) {
  if (![dailyCost, travellers, total].every(Number.isSafeInteger) ||
      dailyCost < 1 || dailyCost > 999999 || travellers < 1 || travellers > 50 ||
      total < 0 || total > 100000000) return null
  const perDay = travellers * dailyCost
  const days = Math.floor(total / perDay)
  const remainder = total - days * perDay
  return {perDay, days, remainder, nextDay: perDay - remainder}
}

if (typeof module !== 'undefined') module.exports = {stayBudget}
