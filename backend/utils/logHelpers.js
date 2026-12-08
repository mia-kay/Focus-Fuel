const { isPlainObject, isNumberInRange } = require('./validation');

function computeLogMetrics({ study, sleep, breaks, stress }) {
  let burnout = 'Low';

  if (sleep < 5 && stress > 7 && study > 6) {
    burnout = 'High';
  } else if (sleep < 6 || stress > 6 || study > 8) {
    burnout = 'Moderate';
  }

  let productivity = Math.round(sleep * 12 + study * 8 + breaks * 4 - stress * 10);

  productivity = Math.max(0, Math.min(100, productivity));

  let recommendation = 'Great balance! Keep maintaining your current routine.';

  if (burnout === 'High') {
    recommendation = 'High burnout detected. Reduce study load and prioritize sleep immediately.';
  } else if (burnout === 'Moderate') {
    recommendation = "You're slightly imbalanced. Improve sleep and take more structured breaks.";
  }

  return { burnout, productivity, recommendation };
}

function validateLogInput(body) {
  if (!isPlainObject(body) || Object.keys(body).length === 0) {
    return 'Request body must be a non-empty JSON object.';
  }

  const { study, sleep, breaks, stress } = body;

  if (!isNumberInRange(study, 0, 24)) {
    return 'Study hours must be a number between 0 and 24.';
  }

  if (!isNumberInRange(sleep, 0, 24)) {
    return 'Sleep hours must be a number between 0 and 24.';
  }

  if (!isNumberInRange(breaks, 0, 50)) {
    return 'Breaks taken must be a number between 0 and 50.';
  }

  if (!isNumberInRange(stress, 0, 10)) {
    return 'Stress level must be a number between 0 and 10.';
  }

  return null;
}

module.exports = { computeLogMetrics, validateLogInput };
