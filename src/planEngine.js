const DEFAULT_SETTINGS = {
  targetMinutes: 248,
  daysPerWeek: 5,
  baseVolume: 35,
};

const WEEK_BLUEPRINTS = [
  { wk: 1, phaseKey: 'base', phaseLabel: 'Base', multiplier: 1.00 },
  { wk: 2, phaseKey: 'base', phaseLabel: 'Base', multiplier: 1.08 },
  { wk: 3, phaseKey: 'base', phaseLabel: 'Base', multiplier: 1.18 },
  { wk: 4, phaseKey: 'base', phaseLabel: 'Base ↓', multiplier: 0.90, cut: true },
  { wk: 5, phaseKey: 'base', phaseLabel: 'Base', multiplier: 1.25 },
  { wk: 6, phaseKey: 'build', phaseLabel: 'Build', multiplier: 1.35 },
  { wk: 7, phaseKey: 'build', phaseLabel: 'Build', multiplier: 1.45 },
  { wk: 8, phaseKey: 'build', phaseLabel: 'Build ↓', multiplier: 1.10, cut: true },
  { wk: 9, phaseKey: 'build', phaseLabel: 'Build', multiplier: 1.60 },
  { wk: 10, phaseKey: 'build', phaseLabel: 'Build', multiplier: 1.68 },
  { wk: 11, phaseKey: 'build', phaseLabel: 'Build ↓', multiplier: 1.25, cut: true },
  { wk: 12, phaseKey: 'peak', phaseLabel: 'Peak', multiplier: 1.80 },
  { wk: 13, phaseKey: 'peak', phaseLabel: 'Peak', multiplier: 1.92, peak: true },
  { wk: 14, phaseKey: 'peak', phaseLabel: 'Peak', multiplier: 2.00, peak: true },
  { wk: 15, phaseKey: 'peak', phaseLabel: 'Peak ↓', multiplier: 1.55, cut: true },
  { wk: 16, phaseKey: 'taper', phaseLabel: 'Taper', multiplier: 1.28 },
  { wk: 17, phaseKey: 'taper', phaseLabel: 'Taper', multiplier: 1.00 },
  { wk: 18, phaseKey: 'taper', phaseLabel: 'Taper', multiplier: 0.74 },
  { wk: 19, phaseKey: 'taper', phaseLabel: 'Race week', multiplier: 0.38, race: true },
];

const PHASE_TEXT = {
  base: {
    title: 'Base building',
    description: 'Goal: establish the aerobic base, build the habit, and protect connective tissue.',
  },
  build: {
    title: 'Build',
    description: 'Goal: add quality work - tempo runs and marathon-pace kilometres.',
  },
  peak: {
    title: 'Peak',
    description: 'Goal: peak fitness with your longest long runs and highest weekly volume.',
  },
  taper: {
    title: 'Taper',
    description: 'Goal: absorb fitness, arrive at the start line fresh, and keep the legs sharp.',
  },
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function formatDuration(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = Math.round(totalMinutes % 60).toString().padStart(2, '0');
  return `${hours}:${minutes}`;
}

function formatPace(secondsPerKm) {
  const rounded = Math.round(secondsPerKm);
  const minutes = Math.floor(rounded / 60);
  const seconds = (rounded % 60).toString().padStart(2, '0');
  return `${minutes}:${seconds} /km`;
}

function splitKm(totalKm, parts) {
  if (parts <= 0) return [];
  const roundedTotal = Math.max(0, Math.round(totalKm));
  const base = Math.floor(roundedTotal / parts);
  let remainder = roundedTotal - base * parts;
  return Array.from({ length: parts }, () => {
    const value = base + (remainder > 0 ? 1 : 0);
    if (remainder > 0) remainder -= 1;
    return value;
  });
}

function paceModel(targetMinutes) {
  const marathonPace = (targetMinutes * 60) / 42.195;
  return {
    target: formatDuration(targetMinutes),
    marathon: formatPace(marathonPace),
    easy: `${formatPace(marathonPace + 72)}–${formatPace(marathonPace + 112)}`,
    tempo: `${formatPace(marathonPace - 30)}–${formatPace(marathonPace - 10)}`,
    longRun: `${formatPace(marathonPace + 82)}–${formatPace(marathonPace + 132)}`,
    marathonPaceSeconds: marathonPace,
  };
}

function weekWorkoutText(blueprint, longKm, workoutKm) {
  if (blueprint.race) return 'Shakeouts + RACE DAY';
  if (blueprint.phaseKey === 'base') return `Easy ${workoutKm} km + strides`;
  if (blueprint.phaseKey === 'build') {
    if (blueprint.wk === 6) return `${workoutKm} km w/ 3×1.6 km tempo`;
    if (blueprint.wk === 7) return `${workoutKm} km w/ 6 km @ MP`;
    if (blueprint.wk === 8) return 'Cutback week';
    if (blueprint.wk === 9) return `${workoutKm} km w/ 6 km @ MP`;
    if (blueprint.wk === 10) return `${workoutKm} km w/ 4×2 km tempo`;
    return 'Cutback week';
  }
  if (blueprint.phaseKey === 'peak') {
    if (blueprint.wk === 12) return `${workoutKm} km w/ 8 km @ MP`;
    if (blueprint.wk === 13) return `${workoutKm} km w/ 5×1.6 km tempo`;
    if (blueprint.wk === 14) return `${workoutKm} km w/ 10 km @ MP`;
    return 'Cutback week';
  }
  if (blueprint.phaseKey === 'taper') {
    if (blueprint.wk === 16) return `${workoutKm} km w/ 5 km @ MP`;
    if (blueprint.wk === 17) return `${workoutKm} km w/ 5 km @ MP`;
    if (blueprint.wk === 18) return `${workoutKm} km w/ 3 km @ MP`;
  }
  return `${workoutKm} km`;
}

function keyWorkoutText(blueprint, longKm) {
  if (blueprint.race) return 'Shakeouts + RACE DAY';
  if (blueprint.phaseKey === 'base') return `Easy long ${longKm} km`;
  if (blueprint.phaseKey === 'build') {
    if (blueprint.wk === 6) return `Long ${longKm} km + 3×1.6 km tempo`;
    if (blueprint.wk === 7) return `Long ${longKm} km + 6 km @ MP`;
    if (blueprint.wk === 8) return `Cutback — long ${longKm} km`;
    if (blueprint.wk === 9) return `Long ${longKm} km + 6 km @ MP`;
    if (blueprint.wk === 10) return `Long ${longKm} km + 4×2 km tempo`;
    return `Cutback — long ${longKm} km`;
  }
  if (blueprint.phaseKey === 'peak') {
    if (blueprint.wk === 12) return `Long ${longKm} km + 8 km @ MP`;
    if (blueprint.wk === 13) return `Long ${longKm} km + 5×1.6 km tempo`;
    if (blueprint.wk === 14) return `Long ${longKm} km + 10 km @ MP`;
    return `Cutback — long ${longKm} km`;
  }
  if (blueprint.phaseKey === 'taper') {
    if (blueprint.wk === 16) return `Long ${longKm} km, race pace work`;
    if (blueprint.wk === 17) return `Long ${longKm} km, 5 km @ MP`;
    if (blueprint.wk === 18) return `Long ${longKm} km, feel good`;
  }
  return `Long ${longKm} km`;
}

function buildDayMap(settings, blueprint, longKm, workoutKm, easyParts) {
  const dayMap = {
    mon: 'Rest',
    tue: 'Rest',
    wed: 'Rest',
    thu: 'Rest',
    fri: 'Rest',
    sat: 'Rest',
    sun: 'Rest',
  };

  if (blueprint.race) {
    dayMap.tue = `Shakeout ${easyParts[0] || 5} km`;
    dayMap.wed = `Shakeout ${easyParts[1] || 3} km`;
    dayMap.fri = `Shakeout ${easyParts[2] || 2} km`;
    dayMap.sun = 'RACE DAY';
    return dayMap;
  }

  if (settings.daysPerWeek <= 2) {
    dayMap.tue = `Workout ${workoutKm + easyParts.reduce((sum, km) => sum + km, 0)} km`;
    dayMap.sat = `Long ${longKm} km (${blueprint.cut ? 'cutback' : 'easy'})`;
    return dayMap;
  }

  if (settings.daysPerWeek === 3) {
    dayMap.tue = `Easy ${easyParts[0] || 3} km`;
    dayMap.thu = weekWorkoutText(blueprint, longKm, workoutKm);
    dayMap.sat = `Long ${longKm} km (${blueprint.cut ? 'cutback' : 'easy'})`;
    return dayMap;
  }

  if (settings.daysPerWeek === 4) {
    dayMap.tue = `Easy ${easyParts[0]} km`;
    dayMap.thu = weekWorkoutText(blueprint, longKm, workoutKm);
    dayMap.fri = `Easy ${easyParts[1]} km`;
    dayMap.sat = `Long ${longKm} km (${blueprint.cut ? 'cutback' : 'easy'})`;
    return dayMap;
  }

  if (settings.daysPerWeek === 6) {
    dayMap.mon = `Recovery ${easyParts[0]} km`;
    dayMap.tue = `Easy ${easyParts[1]} km`;
    dayMap.wed = weekWorkoutText(blueprint, longKm, workoutKm);
    dayMap.thu = `Easy ${easyParts[2]} km`;
    dayMap.fri = `Easy ${easyParts[3]} km`;
    dayMap.sat = `Long ${longKm} km (${blueprint.cut ? 'cutback' : blueprint.race ? 'race' : 'easy'})`;
    return dayMap;
  }

  if (settings.daysPerWeek >= 7) {
    dayMap.mon = `Recovery ${easyParts[0] || 3} km`;
    dayMap.tue = `Easy ${easyParts[1] || 3} km`;
    dayMap.wed = weekWorkoutText(blueprint, longKm, workoutKm);
    dayMap.thu = `Easy ${easyParts[2] || 3} km`;
    dayMap.fri = `Easy ${easyParts[3] || 3} km`;
    dayMap.sat = `Long ${longKm} km (${blueprint.cut ? 'cutback' : blueprint.race ? 'race' : 'easy'})`;
    dayMap.sun = `Easy ${easyParts[4] || 3} km`;
    return dayMap;
  }

  dayMap.tue = `Easy ${easyParts[0]} km`;
  dayMap.wed = weekWorkoutText(blueprint, longKm, workoutKm);
  dayMap.thu = `Easy ${easyParts[1]} km`;
  dayMap.fri = `Easy ${easyParts[2]} km`;
  dayMap.sat = `Long ${longKm} km (${blueprint.cut ? 'cutback' : 'easy'})`;
  return dayMap;
}

function normalizeSettings(input = {}) {
  return {
    targetMinutes: clamp(Number(input.targetMinutes) || DEFAULT_SETTINGS.targetMinutes, 225, 300),
    daysPerWeek: clamp(Number(input.daysPerWeek) || DEFAULT_SETTINGS.daysPerWeek, 2, 7),
    baseVolume: clamp(Number(input.baseVolume) || DEFAULT_SETTINGS.baseVolume, 20, 50),
  };
}

function buildPlan(inputSettings = {}) {
  const settings = normalizeSettings(inputSettings);
  const pace = paceModel(settings.targetMinutes);
  const targetAdj = clamp(1 + (248 - settings.targetMinutes) / 240, 0.9, 1.12);
  const daysAdj = 1 + (settings.daysPerWeek - 5) * 0.05;
  const volumeScale = targetAdj * daysAdj;
  const phaseFactors = {
    base: { long: 0.38, workout: 0.08, minLong: 12, maxLong: 18 },
    build: { long: 0.40, workout: 0.16, minLong: 16, maxLong: 28 },
    peak: { long: 0.45, workout: 0.17, minLong: 22, maxLong: 32 },
    taper: { long: 0.34, workout: 0.12, minLong: 13, maxLong: 22 },
  };

  const weeks = WEEK_BLUEPRINTS.map((blueprint) => {
    const totalKm = Math.max(13, Math.round(settings.baseVolume * blueprint.multiplier * volumeScale));
    const phaseFactor = phaseFactors[blueprint.phaseKey] || phaseFactors.base;
    let longKm = blueprint.race ? 0 : clamp(Math.round(totalKm * phaseFactor.long), phaseFactor.minLong, Math.min(phaseFactor.maxLong, totalKm - 4));
    if (blueprint.phaseKey === 'peak' && blueprint.wk === 14) {
      longKm = clamp(Math.max(longKm, Math.round(totalKm * 0.48)), phaseFactor.minLong, Math.min(32, totalKm - 4));
    }

    let workoutKm = blueprint.race ? 0 : clamp(Math.round(totalKm * phaseFactor.workout), blueprint.phaseKey === 'base' ? 3 : 4, Math.max(4, totalKm - longKm - 6));
    let easyKm = Math.max(0, totalKm - longKm - workoutKm);
    const easyCount = blueprint.race ? 3 : Math.max(1, settings.daysPerWeek - 2);

    if (easyKm < easyCount * 3) {
      const deficit = easyCount * 3 - easyKm;
      workoutKm = Math.max(3, workoutKm - Math.ceil(deficit * 0.4));
      longKm = Math.max(0, longKm - Math.ceil(deficit * 0.6));
      easyKm = Math.max(0, totalKm - longKm - workoutKm);
    }

    const easyParts = splitKm(easyKm, easyCount);
    const sessions = buildDayMap(settings, blueprint, longKm, workoutKm, easyParts);

    return {
      ...blueprint,
      totalKm,
      longKm,
      workoutKm,
      easyKm,
      sessions,
      keyWorkout: keyWorkoutText(blueprint, longKm),
    };
  });

  const peakWeek = weeks.reduce((best, current) => (current.totalKm > best.totalKm ? current : best), weeks[0]);
  const longestRun = weeks.reduce((best, current) => (current.longKm > best.longKm ? current : best), weeks[0]);

  const phaseSummaries = ['base', 'build', 'peak', 'taper'].map((phaseKey) => {
    const phaseWeeks = weeks.filter((week) => week.phaseKey === phaseKey);
    const minTotal = Math.min(...phaseWeeks.map((week) => week.totalKm));
    const maxTotal = Math.max(...phaseWeeks.map((week) => week.totalKm));
    const maxLong = Math.max(...phaseWeeks.map((week) => week.longKm));

    return {
      phaseKey,
      name: PHASE_TEXT[phaseKey].title,
      label:
        phaseKey === 'base'
          ? 'Weeks 1–5'
          : phaseKey === 'build'
            ? 'Weeks 6–11'
            : phaseKey === 'peak'
              ? 'Weeks 12–15'
              : 'Weeks 16–19',
      km: `${minTotal}–${maxTotal} km`,
      fill: maxTotal,
      desc:
        phaseKey === 'base'
          ? 'Build the routine and stay very easy.'
          : phaseKey === 'build'
            ? 'Add marathon pace and tempo work.'
            : phaseKey === 'peak'
              ? 'Longest long runs and biggest aerobic load.'
              : 'Reduce volume, keep sharpness, arrive fresh.',
      maxLong,
    };
  });

  return {
    settings,
    pace,
    weeks,
    peakWeek,
    longestRun,
    phaseSummaries,
  };
}

export { DEFAULT_SETTINGS, PHASE_TEXT, buildPlan, normalizeSettings };
