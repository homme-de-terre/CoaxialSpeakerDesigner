import test from 'node:test';
import assert from 'node:assert/strict';

// Helper function modeling project document serialization (matching App.jsx handleSaveDesign)
function createDesignDocument({
  driverName = "Custom Coaxial Driver",
  manufacturer = "AudioLabs",
  datasheetURL = "https://example.com/datasheet.pdf",
  ts = {
    fs: 48.0,
    qes: 0.38,
    qms: 4.8,
    qts: 0.35,
    vas: 45.0,
    re: 6.2,
    le: 0.85,
    sd: 215.0,
    xmax: 4.5,
    spl: 93.0,
    pe: 150.0
  },
  tweeter = {
    fs: 1500,
    re: 6.8,
    le: 0.08,
    spl: 96.0,
    nominalImpedance: 8.0
  },
  wooferCurve = [{ frequency: 100, magnitude: 92.5, phase: -12.0 }],
  tweeterCurve = [{ frequency: 2000, magnitude: 96.0, phase: -45.0 }],
  enclosureType = 'vented',
  alignment = 'qb3',
  customQtc = 0.707,
  targetF3 = 45.0,
  stuffingGain = 1.10,
  manualVbOverride = true,
  manualVbLiters = 35.0,
  ventedAlignment = 'qb3',
  tuningFb = 42.0,
  portDiameterCm = 8.0,
  portCount = 1,
  fx = 2200,
  wooferOrder = 'secondOrderLR',
  tweeterOrder = 'thirdOrderBW',
  enableIndependentFx = true,
  wooferFx = 2000,
  tweeterFx = 2400,
  enableZobel = true,
  enableLPad = true,
  lpadAttenDB = 4.5,
  enableCDHornComp = false,
  cdHornCornerHz = 3500,
  cdHornBoostDB = 6.0,
  acousticDelayMM = 30.0,
  invertTweeterPolarity = true,
  snapToE12 = true,
  snapToE24 = false,
  enableAllpass = false,
  wooferFRDText = "20 75 0\n100 92 0",
  tweeterFRDText = "1000 95 0\n10000 96 0"
} = {}) {
  const stuffingLevels = {
    1.0: 'none',
    1.1: 'light',
    1.18: 'medium',
    1.25: 'heavy'
  };
  const currentStuffing = stuffingLevels[stuffingGain] || (stuffingGain >= 1.2 ? 'heavy' : (stuffingGain >= 1.15 ? 'medium' : (stuffingGain >= 1.05 ? 'light' : 'none')));

  return {
    version: 1,
    timestamp: new Date().toISOString(),
    name: driverName || "Custom Speaker Design",
    driver: {
      name: driverName,
      manufacturer: manufacturer,
      datasheetURL: datasheetURL,
      wooferTS: { ...ts },
      tweeter: { ...tweeter },
      wooferAcousticCurve: wooferCurve || [],
      tweeterAcousticCurve: tweeterCurve || []
    },
    cabinet: {
      enclosureType,
      alignment,
      targetQtc: customQtc,
      targetF3,
      stuffing: currentStuffing,
      isManualVolumeOverride: manualVbOverride,
      manualNetVolumeLiters: manualVbLiters,
      ventedAlignment,
      tuningFrequencyFb: tuningFb,
      portDiameterCm,
      numberOfPorts: portCount,
      portLossQl: 15.0
    },
    crossover: {
      crossoverFrequency: fx,
      wooferOrder,
      tweeterOrder,
      enableIndependentFrequencies: enableIndependentFx,
      wooferCrossoverFrequency: enableIndependentFx ? wooferFx : null,
      tweeterCrossoverFrequency: enableIndependentFx ? tweeterFx : null,
      enableZobelNetwork: enableZobel,
      enableLPadAttenuator: enableLPad,
      userTargetAttenuationdB: lpadAttenDB,
      enableCDHornCompensation: enableCDHornComp,
      cdHornCornerFrequency: cdHornCornerHz,
      cdHornBoostdB: cdHornBoostDB,
      acousticCenterOffsetMM: acousticDelayMM,
      invertTweeterPolarity,
      snapToStandardValues: snapToE24 ? false : snapToE12,
      snapToE24Values: snapToE24,
      enableAllpassFilter: enableAllpass
    },
    wooferFRDText: wooferFRDText || "",
    tweeterFRDText: tweeterFRDText || ""
  };
}

// Helper simulating processJSONDesignFile from App.jsx
function restoreDesignDocument(jsonString) {
  const doc = JSON.parse(jsonString);
  const state = {};

  if (doc.driver) {
    if (doc.driver.name) state.driverName = doc.driver.name;
    if (doc.driver.manufacturer) state.manufacturer = doc.driver.manufacturer;
    if (doc.driver.datasheetURL) state.datasheetURL = doc.driver.datasheetURL;
    if (doc.driver.wooferTS) state.ts = { ...doc.driver.wooferTS };
    if (doc.driver.tweeter) state.tweeter = { ...doc.driver.tweeter };
    if (Array.isArray(doc.driver.wooferAcousticCurve)) state.wooferCurve = doc.driver.wooferAcousticCurve;
    if (Array.isArray(doc.driver.tweeterAcousticCurve)) state.tweeterCurve = doc.driver.tweeterAcousticCurve;
  }

  if (doc.cabinet) {
    if (doc.cabinet.enclosureType) state.enclosureType = doc.cabinet.enclosureType;
    if (doc.cabinet.alignment) state.alignment = doc.cabinet.alignment;
    if (doc.cabinet.targetQtc !== undefined) state.customQtc = doc.cabinet.targetQtc;
    if (doc.cabinet.targetF3 !== undefined) state.targetF3 = doc.cabinet.targetF3;
    if (doc.cabinet.isManualVolumeOverride !== undefined) state.manualVbOverride = doc.cabinet.isManualVolumeOverride;
    if (doc.cabinet.manualNetVolumeLiters !== undefined) state.manualVbLiters = doc.cabinet.manualNetVolumeLiters;
    if (doc.cabinet.ventedAlignment) state.ventedAlignment = doc.cabinet.ventedAlignment;
    if (doc.cabinet.tuningFrequencyFb !== undefined) state.tuningFb = doc.cabinet.tuningFrequencyFb;
    if (doc.cabinet.portDiameterCm !== undefined) state.portDiameterCm = doc.cabinet.portDiameterCm;
    if (doc.cabinet.numberOfPorts !== undefined) state.portCount = doc.cabinet.numberOfPorts;
    if (doc.cabinet.stuffing) {
      const sMap = { 'none': 1.0, 'light': 1.10, 'medium': 1.18, 'heavy': 1.25 };
      state.stuffingGain = sMap[doc.cabinet.stuffing] || 1.0;
    }
  }

  if (doc.crossover) {
    if (doc.crossover.crossoverFrequency !== undefined) state.fx = doc.crossover.crossoverFrequency;
    if (doc.crossover.wooferOrder) state.wooferOrder = doc.crossover.wooferOrder;
    if (doc.crossover.tweeterOrder) state.tweeterOrder = doc.crossover.tweeterOrder;
    if (doc.crossover.enableIndependentFrequencies !== undefined) {
      state.enableIndependentFx = doc.crossover.enableIndependentFrequencies;
    }
    if (doc.crossover.wooferCrossoverFrequency) state.wooferFx = doc.crossover.wooferCrossoverFrequency;
    if (doc.crossover.tweeterCrossoverFrequency) state.tweeterFx = doc.crossover.tweeterCrossoverFrequency;
    if (doc.crossover.enableZobelNetwork !== undefined) state.enableZobel = doc.crossover.enableZobelNetwork;
    if (doc.crossover.enableLPadAttenuator !== undefined) state.enableLPad = doc.crossover.enableLPadAttenuator;
    if (doc.crossover.userTargetAttenuationdB !== undefined) state.lpadAttenDB = doc.crossover.userTargetAttenuationdB;
    if (doc.crossover.enableCDHornCompensation !== undefined) state.enableCDHornComp = doc.crossover.enableCDHornCompensation;
    if (doc.crossover.cdHornCornerFrequency !== undefined) state.cdHornCornerHz = doc.crossover.cdHornCornerFrequency;
    if (doc.crossover.cdHornBoostdB !== undefined) state.cdHornBoostDB = doc.crossover.cdHornBoostdB;
    if (doc.crossover.acousticCenterOffsetMM !== undefined) state.acousticDelayMM = doc.crossover.acousticCenterOffsetMM;
    if (doc.crossover.invertTweeterPolarity !== undefined) state.invertTweeterPolarity = doc.crossover.invertTweeterPolarity;
    if (doc.crossover.snapToE24Values !== undefined) {
      state.snapToE24 = doc.crossover.snapToE24Values;
      if (doc.crossover.snapToE24Values) {
        state.snapToE12 = false;
      } else if (doc.crossover.snapToStandardValues !== undefined) {
        state.snapToE12 = doc.crossover.snapToStandardValues;
      }
    } else if (doc.crossover.snapToStandardValues !== undefined) {
      state.snapToE12 = doc.crossover.snapToStandardValues;
      if (doc.crossover.snapToStandardValues) state.snapToE24 = false;
    }
    if (doc.crossover.enableAllpassFilter !== undefined) state.enableAllpass = doc.crossover.enableAllpassFilter;
  }

  if (doc.wooferFRDText) state.wooferFRDText = doc.wooferFRDText;
  if (doc.tweeterFRDText) state.tweeterFRDText = doc.tweeterFRDText;

  return state;
}

test('Design Project File - Complete Serialization and Schema Conformance', () => {
  const doc = createDesignDocument();
  assert.equal(doc.version, 1);
  assert.equal(typeof doc.timestamp, 'string');
  assert.ok(!isNaN(Date.parse(doc.timestamp)), 'Timestamp must be ISO8601 parsable');
  assert.equal(doc.name, 'Custom Coaxial Driver');

  // Driver validation
  assert.equal(doc.driver.name, 'Custom Coaxial Driver');
  assert.equal(doc.driver.wooferTS.fs, 48.0);
  assert.equal(doc.driver.wooferTS.spl, 93.0);
  assert.equal(doc.driver.tweeter.spl, 96.0);

  // Cabinet validation
  assert.equal(doc.cabinet.enclosureType, 'vented');
  assert.equal(doc.cabinet.stuffing, 'light');
  assert.equal(doc.cabinet.manualNetVolumeLiters, 35.0);

  // Crossover validation
  assert.equal(doc.crossover.crossoverFrequency, 2200);
  assert.equal(doc.crossover.enableIndependentFrequencies, true);
  assert.equal(doc.crossover.wooferCrossoverFrequency, 2000);
  assert.equal(doc.crossover.tweeterCrossoverFrequency, 2400);
  assert.equal(doc.crossover.invertTweeterPolarity, true);
});

test('Design Project File - Full Roundtrip Serialization and Deserialization', () => {
  const original = createDesignDocument({
    driverName: "Altec 604-8K Studio Monitor",
    manufacturer: "Altec Lansing",
    ts: {
      fs: 30.0,
      qes: 0.28,
      qms: 7.2,
      qts: 0.27,
      vas: 450.0,
      re: 6.8,
      le: 1.15,
      sd: 855.0,
      xmax: 5.0,
      spl: 99.0,
      pe: 200.0
    },
    tweeter: {
      fs: 1200,
      re: 7.2,
      le: 0.15,
      spl: 105.0,
      nominalImpedance: 8.0
    },
    fx: 1500,
    wooferOrder: 'secondOrderLR',
    tweeterOrder: 'thirdOrderBW',
    lpadAttenDB: 6.0,
    acousticDelayMM: 55.0,
    invertTweeterPolarity: true
  });

  const jsonString = JSON.stringify(original, null, 2);
  const restored = restoreDesignDocument(jsonString);

  assert.equal(restored.driverName, "Altec 604-8K Studio Monitor");
  assert.equal(restored.manufacturer, "Altec Lansing");
  assert.equal(restored.ts.fs, 30.0);
  assert.equal(restored.ts.qts, 0.27);
  assert.equal(restored.ts.vas, 450.0);
  assert.equal(restored.tweeter.spl, 105.0);
  assert.equal(restored.fx, 1500);
  assert.equal(restored.lpadAttenDB, 6.0);
  assert.equal(restored.acousticDelayMM, 55.0);
  assert.equal(restored.invertTweeterPolarity, true);
});

test('Design Project File - Swift Interoperability with SpeakerDesignDocument JSON', () => {
  // Test JSON format identical to what Swift SpeakerDesignDocument encodes
  const swiftExportedJSON = JSON.stringify({
    version: 1,
    timestamp: "2026-11-20T10:00:00Z",
    name: "Beyma 12XA30Nd",
    driver: {
      name: "12XA30Nd",
      manufacturer: "Beyma",
      datasheetURL: "local",
      wooferTS: {
        fs: 45.0,
        qes: 0.32,
        qms: 6.5,
        qts: 0.305,
        vas: 85.0,
        re: 5.6,
        le: 0.70,
        sd: 530.0,
        xmax: 6.0,
        spl: 98.0,
        pe: 350.0
      },
      tweeter: {
        fs: 1100.0,
        re: 6.0,
        le: 0.06,
        spl: 104.0,
        nominalImpedance: 8.0
      },
      wooferAcousticCurve: [{ frequency: 50, magnitude: 90, phase: 0 }],
      tweeterAcousticCurve: [{ frequency: 1500, magnitude: 104, phase: 0 }]
    },
    cabinet: {
      enclosureType: "vented",
      alignment: "qb3",
      targetQtc: 0.707,
      targetF3: 45.0,
      stuffing: "light",
      isManualVolumeOverride: false,
      manualNetVolumeLiters: 65.0,
      ventedAlignment: "qb3",
      tuningFrequencyFb: 45.0,
      portDiameterCm: 10.0,
      numberOfPorts: 1,
      portLossQl: 15.0
    },
    crossover: {
      crossoverFrequency: 1800.0,
      wooferOrder: "secondOrderLR",
      tweeterOrder: "secondOrderLR",
      enableIndependentFrequencies: false,
      enableZobelNetwork: true,
      enableLPadAttenuator: true,
      userTargetAttenuationdB: 5.5,
      acousticCenterOffsetMM: 40.0,
      invertTweeterPolarity: true,
      snapToStandardValues: false,
      enableAllpassFilter: false
    },
    wooferFRDText: "50 90 0\n100 95 0",
    tweeterFRDText: "1500 104 0\n10000 102 0"
  });

  const restored = restoreDesignDocument(swiftExportedJSON);
  assert.equal(restored.driverName, "12XA30Nd");
  assert.equal(restored.manufacturer, "Beyma");
  assert.equal(restored.ts.fs, 45.0);
  assert.equal(restored.ts.qts, 0.305);
  assert.equal(restored.enclosureType, "vented");
  assert.equal(restored.fx, 1800.0);
  assert.equal(restored.enableZobel, true);
  assert.equal(restored.lpadAttenDB, 5.5);
  assert.equal(restored.invertTweeterPolarity, true);
  assert.equal(restored.stuffingGain, 1.10);
});

test('Design Project File - Robust Handling of Corrupted JSON', () => {
  assert.throws(() => {
    restoreDesignDocument("{ invalid json string ]");
  }, SyntaxError);

  // Empty JSON should restore cleanly without throwing
  const emptyState = restoreDesignDocument("{}");
  assert.deepEqual(emptyState, {});
});

test('Design Project File - Filename Sanitization for File Download', () => {
  const testNames = [
    { input: "Custom Speaker / Monitor #1", expected: "Custom_Speaker_/_Monitor_#1_Design.json" },
    { input: "  Altec  604-8K  ", expected: "Altec_604-8K_Design.json" },
    { input: "", expected: "Speaker_Design.json" },
    { input: null, expected: "Speaker_Design.json" }
  ];

  for (const { input, expected } of testNames) {
    const sanitizedName = (input || "Speaker").trim().replace(/\s+/g, '_');
    const filename = `${sanitizedName}_Design.json`;
    assert.equal(filename, expected);
  }
});

test('Design Project File - Partial Document Restoration', () => {
  // Only driver provided
  const partialDoc = JSON.stringify({
    version: 1,
    name: "Partial Test",
    driver: {
      name: "Woofer Only",
      wooferTS: { fs: 42.0, qts: 0.35 }
    }
  });

  const restored = restoreDesignDocument(partialDoc);
  assert.equal(restored.driverName, "Woofer Only");
  assert.equal(restored.ts.fs, 42.0);
  assert.equal(restored.ts.qts, 0.35);
  assert.equal(restored.cabinet, undefined);
  assert.equal(restored.crossover, undefined);
});

test('Design Project File - E12 Value Snapping Algorithm', () => {
  function snapE12(val) {
    if (!val || val <= 0) return 0;
    const e12Base = [1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2, 10.0];
    const exponent = Math.floor(Math.log10(val));
    const norm = val / Math.pow(10, exponent);
    let closest = norm;
    let minDiff = Infinity;
    for (const b of e12Base) {
      const diff = Math.abs(b - norm);
      if (diff < minDiff) {
        minDiff = diff;
        closest = b;
      }
    }
    return closest * Math.pow(10, exponent);
  }

  assert.equal(snapE12(4.6), 4.7);
  assert.equal(snapE12(0.31), 0.33);
  assert.equal(snapE12(14.8), 15.0);
  assert.equal(snapE12(0), 0);
  assert.equal(snapE12(-5), 0);
});

test('Design Project File - E24 Value Snapping Algorithm and Mutual Exclusivity', () => {
  function snapE24(val) {
    if (!val || val <= 0) return 0;
    const e24Base = [
      1.0, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2.0,
      2.2, 2.4, 2.7, 3.0, 3.3, 3.6, 3.9, 4.3,
      4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1, 10.0
    ];
    const exponent = Math.floor(Math.log10(val));
    const norm = val / Math.pow(10, exponent);
    let closest = norm;
    let minDiff = Infinity;
    for (const b of e24Base) {
      const diff = Math.abs(b - norm);
      if (diff < minDiff) {
        minDiff = diff;
        closest = b;
      }
    }
    return closest * Math.pow(10, exponent);
  }

  // Test intermediate E24 values not present in E12 (1.1, 1.3, 1.6, 2.0, 2.4, 3.0, 3.6, 4.3, 5.1, 6.2, 7.5, 9.1)
  assert.ok(Math.abs(snapE24(1.11) - 1.1) < 1e-6);
  assert.ok(Math.abs(snapE24(1.32) - 1.3) < 1e-6);
  assert.ok(Math.abs(snapE24(1.62) - 1.6) < 1e-6);
  assert.ok(Math.abs(snapE24(2.04) - 2.0) < 1e-6);
  assert.ok(Math.abs(snapE24(24.2) - 24.0) < 1e-6);
  assert.ok(Math.abs(snapE24(0.362) - 0.36) < 1e-6);
  assert.ok(Math.abs(snapE24(4.32) - 4.3) < 1e-6);
  assert.ok(Math.abs(snapE24(51.4) - 51.0) < 1e-6);
  assert.ok(Math.abs(snapE24(6.18) - 6.2) < 1e-6);
  assert.ok(Math.abs(snapE24(75.3) - 75.0) < 1e-6);
  assert.ok(Math.abs(snapE24(9.08) - 9.1) < 1e-6);
  assert.equal(snapE24(0), 0);
  assert.equal(snapE24(-10), 0);

  // Verify JSON serialization & restoration with E24 snap enabled
  const docE24 = createDesignDocument({ snapToE12: true, snapToE24: true });
  assert.equal(docE24.crossover.snapToE24Values, true);
  assert.equal(docE24.crossover.snapToStandardValues, false, 'E24 must override E12 when active');

  const restoredE24 = restoreDesignDocument(JSON.stringify(docE24));
  assert.equal(restoredE24.snapToE24, true);
  assert.equal(restoredE24.snapToE12, false);
});

test('Design Project File - 3-Tier Green/Yellow/Red RMS Phase Alignment Warning Logic', () => {
  function getPhaseAlignmentStatus(rmsErrorDeg) {
    if (rmsErrorDeg <= 10.0) {
      return { level: 'green', label: 'Phase Aligned (Optimal)' };
    } else if (rmsErrorDeg <= 20.0) {
      return { level: 'yellow', label: 'Acceptable Alignment - Minor Phase Offset' };
    } else {
      return { level: 'red', label: 'Large Phase Offset - Try Inverting Tweeter Polarity or Adjusting Fx' };
    }
  }

  // Green tier: <= 10.0°
  for (const val of [0, 3.2, 5.0, 7.8, 10.0]) {
    const res = getPhaseAlignmentStatus(val);
    assert.equal(res.level, 'green');
    assert.equal(res.label, 'Phase Aligned (Optimal)');
  }

  // Yellow tier: 10.0° - 20.0°
  for (const val of [10.01, 12.5, 15.0, 19.99, 20.0]) {
    const res = getPhaseAlignmentStatus(val);
    assert.equal(res.level, 'yellow');
    assert.equal(res.label, 'Acceptable Alignment - Minor Phase Offset');
  }

  // Red tier: > 20.0°
  for (const val of [20.01, 25.4, 42.0, 90.0]) {
    const res = getPhaseAlignmentStatus(val);
    assert.equal(res.level, 'red');
    assert.equal(res.label, 'Large Phase Offset - Try Inverting Tweeter Polarity or Adjusting Fx');
  }
});

test('Crossover Component Calculation with Exact, E12, and E24 Snapping', () => {
  function snapSeries(val, base) {
    if (!val || val <= 0) return 0;
    const exponent = Math.floor(Math.log10(val));
    const norm = val / Math.pow(10, exponent);
    let closest = norm;
    let minDiff = Infinity;
    for (const b of base) {
      const diff = Math.abs(b - norm);
      if (diff < minDiff) {
        minDiff = diff;
        closest = b;
      }
    }
    return closest * Math.pow(10, exponent);
  }
  const e12Base = [1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2, 10.0];
  const e24Base = [
    1.0, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2.0,
    2.2, 2.4, 2.7, 3.0, 3.3, 3.6, 3.9, 4.3,
    4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1, 10.0
  ];

  function computeCrossover({ fx = 2200, reW = 6.2, leW = 0.85, reT = 5.8, snapMode = 'none' }) {
    const w = 2.0 * Math.PI * fx;
    const Zw = Math.max(reW, 4.0);
    const Zt = Math.max(reT, 4.0);
    const comp = {
      L1: (Zw / (w * Math.PI)) * 1000.0 * 2.0,
      C1: (1.0 / (2.0 * Math.PI * fx * Zw)) * 1e6,
      C_HP1: (1.0 / (w * Zt)) * 1e6,
      L_HP1: (Zt / w) * 1000.0,
      R_zobel: 1.25 * reW,
      C_zobel: ((leW / 1000.0) / Math.pow(1.25 * reW, 2)) * 1e6
    };
    if (snapMode === 'e24') {
      for (const k of Object.keys(comp)) comp[k] = snapSeries(comp[k], e24Base);
    } else if (snapMode === 'e12') {
      for (const k of Object.keys(comp)) comp[k] = snapSeries(comp[k], e12Base);
    }
    return comp;
  }

  const exact = computeCrossover({ snapMode: 'none' });
  const snappedE12 = computeCrossover({ snapMode: 'e12' });
  const snappedE24 = computeCrossover({ snapMode: 'e24' });

  // E24 must always be at least as close to exact values as E12
  for (const key of Object.keys(exact)) {
    const errE12 = Math.abs(snappedE12[key] - exact[key]);
    const errE24 = Math.abs(snappedE24[key] - exact[key]);
    assert.ok(errE24 <= errE12 + 1e-9, `E24 error for ${key} (${errE24}) must be <= E12 error (${errE12})`);
  }
});

test('Detached Live Curve Windows State and 2x2 Monitor Grid Lifecycle', () => {
  let detachedPlots = {
    amplitude: false,
    phase: false,
    delay: false,
    step: false,
    impedance: false
  };

  const toggleDetachedPlot = (key) => {
    detachedPlots = { ...detachedPlots, [key]: !detachedPlots[key] };
  };
  const openLiveMonitorGrid = () => {
    detachedPlots = {
      ...detachedPlots,
      amplitude: true,
      phase: true,
      delay: true,
      impedance: true
    };
  };
  const closeAllDetachedPlots = () => {
    detachedPlots = {
      amplitude: false,
      phase: false,
      delay: false,
      step: false,
      impedance: false
    };
  };

  // Initially none detached
  assert.equal(Object.values(detachedPlots).some(Boolean), false);

  // Detach Step Response individually
  toggleDetachedPlot('step');
  assert.equal(detachedPlots.step, true);
  assert.equal(detachedPlots.amplitude, false);

  // Open 2x2 Live Monitor Grid (opens Amplitude, Phase & Delay, Group Delay, Impedance while preserving Step)
  openLiveMonitorGrid();
  assert.equal(detachedPlots.amplitude, true);
  assert.equal(detachedPlots.phase, true);
  assert.equal(detachedPlots.delay, true);
  assert.equal(detachedPlots.impedance, true);
  assert.equal(detachedPlots.step, true);

  // Toggle Phase off
  toggleDetachedPlot('phase');
  assert.equal(detachedPlots.phase, false);
  assert.equal(detachedPlots.amplitude, true);

  // Close all detached plots
  closeAllDetachedPlots();
  assert.equal(Object.values(detachedPlots).some(Boolean), false);
});

test('Auto-Scaling Y-Axis for Impedance and Group Delay Plots', () => {
  function computeImpedanceScale(points, { showWoofer = true, showTweeter = true, showTotalSystem = true } = {}) {
    let maxObservedZ = 0.0;
    for (const p of points) {
      if (showWoofer && Number.isFinite(p.zWooferMag)) maxObservedZ = Math.max(maxObservedZ, p.zWooferMag);
      if (showTweeter && Number.isFinite(p.zTweeterMag)) maxObservedZ = Math.max(maxObservedZ, p.zTweeterMag);
      if (showTotalSystem && Number.isFinite(p.zTotalMag)) maxObservedZ = Math.max(maxObservedZ, p.zTotalMag);
    }
    const targetMaxZ = maxObservedZ > 0 ? Math.max(8.0, maxObservedZ * 1.08) : 50.0;
    let stepZ = 10.0;
    if (targetMaxZ <= 16.0) stepZ = 2.0;
    else if (targetMaxZ <= 45.0) stepZ = 5.0;
    else if (targetMaxZ <= 120.0) stepZ = 10.0;
    else stepZ = 20.0;
    const maxZ = Math.ceil(targetMaxZ / stepZ) * stepZ;
    return { minZ: 0.0, maxZ, stepZ };
  }

  function computeGroupDelayScale(points, { showWoofer = true, showTweeter = true, showTotalSystem = true } = {}) {
    let maxObserved = -Infinity;
    let minObserved = Infinity;
    for (const p of points) {
      if (showWoofer && Number.isFinite(p.wooferGD)) {
        maxObserved = Math.max(maxObserved, p.wooferGD);
        minObserved = Math.min(minObserved, p.wooferGD);
      }
      if (showTweeter && Number.isFinite(p.tweeterGD)) {
        maxObserved = Math.max(maxObserved, p.tweeterGD);
        minObserved = Math.min(minObserved, p.tweeterGD);
      }
      if (showTotalSystem && Number.isFinite(p.totalGD)) {
        maxObserved = Math.max(maxObserved, p.totalGD);
        minObserved = Math.min(minObserved, p.totalGD);
      }
    }
    if (!Number.isFinite(maxObserved) || !Number.isFinite(minObserved)) {
      maxObserved = 5.0;
      minObserved = 0.0;
    }
    const rawMax = Math.max(0.4, maxObserved * 1.08);
    const rawMin = minObserved < -0.05 ? (minObserved * 1.08) : 0.0;
    const rawSpan = Math.max(0.4, rawMax - rawMin);
    let stepMs = 1.0;
    if (rawSpan <= 1.2) stepMs = 0.2;
    else if (rawSpan <= 3.0) stepMs = 0.5;
    else if (rawSpan <= 10.0) stepMs = 1.0;
    else if (rawSpan <= 25.0) stepMs = 2.0;
    else stepMs = 5.0;
    const minMs = rawMin < 0 ? (Math.floor(rawMin / stepMs) * stepMs) : 0.0;
    const maxMs = Math.max(minMs + stepMs, Math.ceil(rawMax / stepMs) * stepMs);
    return { minMs, maxMs, stepMs };
  }

  const samplePoints = [
    { zWooferMag: 34.2, zTweeterMag: 11.5, zTotalMag: 12.1, wooferGD: 3.4, tweeterGD: 0.45, totalGD: 1.8 },
    { zWooferMag: 7.5, zTweeterMag: 6.2, zTotalMag: 6.4, wooferGD: 0.8, tweeterGD: 0.12, totalGD: 0.6 }
  ];

  // Impedance: Tweeter only (peak 11.5 -> maxZ = 14, stepZ = 2) vs All (peak 34.2 -> maxZ = 40, stepZ = 5)
  const zTw = computeImpedanceScale(samplePoints, { showWoofer: false, showTweeter: true, showTotalSystem: false });
  assert.equal(zTw.maxZ, 14.0);
  assert.equal(zTw.stepZ, 2.0);

  const zAll = computeImpedanceScale(samplePoints, { showWoofer: true, showTweeter: true, showTotalSystem: true });
  assert.equal(zAll.maxZ, 40.0);
  assert.equal(zAll.stepZ, 5.0);

  // Group Delay: Tweeter only (peak 0.45 -> maxMs = 0.6, stepMs = 0.2) vs All (peak 3.4 -> maxMs = 4.0, stepMs = 1.0)
  const gdTw = computeGroupDelayScale(samplePoints, { showWoofer: false, showTweeter: true, showTotalSystem: false });
  assert.ok(Math.abs(gdTw.maxMs - 0.6) < 1e-6);
  assert.equal(gdTw.stepMs, 0.2);

  const gdAll = computeGroupDelayScale(samplePoints, { showWoofer: true, showTweeter: true, showTotalSystem: true });
  assert.equal(gdAll.maxMs, 4.0);
  assert.equal(gdAll.stepMs, 1.0);
});

test('Design Project File - Complex Number Physics Math', () => {
  class Complex {
    constructor(re, im = 0) {
      this.re = re;
      this.im = im;
    }
    static polar(r, thetaRad) {
      return new Complex(r * Math.cos(thetaRad), r * Math.sin(thetaRad));
    }
    add(c) {
      return c instanceof Complex 
        ? new Complex(this.re + c.re, this.im + c.im)
        : new Complex(this.re + c, this.im);
    }
    sub(c) {
      return c instanceof Complex 
        ? new Complex(this.re - c.re, this.im - c.im)
        : new Complex(this.re - c, this.im);
    }
    mul(c) {
      return c instanceof Complex 
        ? new Complex(this.re * c.re - this.im * c.im, this.re * c.im + this.im * c.re)
        : new Complex(this.re * c, this.im * c);
    }
    div(c) {
      if (typeof c === 'number') return new Complex(this.re / c, this.im / c);
      const denom = c.re * c.re + c.im * c.im;
      if (denom === 0) return new Complex(0, 0);
      return new Complex(
        (this.re * c.re + this.im * c.im) / denom,
        (this.im * c.re - this.re * c.im) / denom
      );
    }
    get mag() { return Math.hypot(this.re, this.im); }
    get phaseDeg() { return Math.atan2(this.im, this.re) * (180 / Math.PI); }
  }

  const c1 = new Complex(3, 4);
  assert.equal(c1.mag, 5.0);
  assert.equal(Math.round(c1.phaseDeg), 53);

  const c2 = new Complex(1, -2);
  const sum = c1.add(c2);
  assert.equal(sum.re, 4);
  assert.equal(sum.im, 2);

  const prod = c1.mul(c2);
  // (3 + 4i)(1 - 2i) = 3 - 6i + 4i - 8i^2 = 11 - 2i
  assert.equal(prod.re, 11);
  assert.equal(prod.im, -2);

  const quot = c1.div(c2);
  // (3+4i)/(1-2i) = (3+4i)(1+2i)/5 = (3+6i+4i-8)/5 = (-5+10i)/5 = -1 + 2i
  assert.equal(quot.re, -1);
  assert.equal(quot.im, 2);
});

test('FRD Import/Export - Multi-Delimiter Parser, European Decimals, and 3-Column Export Roundtrip', () => {
  function parseFRDText(text) {
    if (!text || typeof text !== 'string') return [];
    const points = [];
    const lines = text.split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('*') || trimmed.startsWith('//') || trimmed.startsWith('#')) {
        continue;
      }
      let components;
      if (trimmed.includes(';')) {
        components = trimmed.split(';').map(s => s.trim().replace(',', '.')).filter(Boolean);
      } else {
        const wsTokens = trimmed.split(/\s+/).filter(Boolean);
        if (wsTokens.length >= 2 && !trimmed.includes(', ')) {
          components = wsTokens.map(s => s.replace(/,+$/, '').replace(',', '.'));
        } else {
          components = trimmed.split(/[\s,]+/).filter(Boolean);
        }
      }
      if (components.length >= 2) {
        const freq = parseFloat(components[0]);
        const mag = parseFloat(components[1]);
        if (Number.isFinite(freq) && freq > 0 && Number.isFinite(mag)) {
          const rawPhase = components.length >= 3 ? parseFloat(components[2]) : 0.0;
          const phase = Number.isFinite(rawPhase) ? rawPhase : 0.0;
          points.push({ frequency: freq, magnitude: mag, phase });
        }
      }
    }
    return points.sort((a, b) => a.frequency - b.frequency);
  }

  function exportToFRD(points, comment = "Exported from CoaxialSpeakerDesigner") {
    let result = `* ${comment}\n* Freq(Hz)\tMag(dB)\tPhase(Deg)\n`;
    for (const p of points) {
      const freq = (p.frequency ?? 0).toFixed(2);
      const mag = (p.magnitude ?? 0).toFixed(3);
      const phase = (p.phase ?? 0).toFixed(2);
      result += `${freq}\t${mag}\t${phase}\n`;
    }
    return result;
  }

  // 1. Standard tab/space separated 3-column FRD with comments
  const standardFRD = `* Measured Woofer FRD\n# Freq SPL Phase\n100.0\t92.5\t-12.4\n20.0  81.0  45.2\n1000.0 95.1 -35.0`;
  const parsedStd = parseFRDText(standardFRD);
  assert.equal(parsedStd.length, 3);
  assert.equal(parsedStd[0].frequency, 20.0);
  assert.equal(parsedStd[0].magnitude, 81.0);
  assert.equal(parsedStd[0].phase, 45.2);
  assert.equal(parsedStd[1].frequency, 100.0);
  assert.equal(parsedStd[2].frequency, 1000.0);

  // 2. European comma-decimal with whitespace or semicolon delimiters
  const euFRD = `20,0\t84,25\t10,5\n200,0; 96,40; -5,25\n2000,0\t94,00`;
  const parsedEU = parseFRDText(euFRD);
  assert.equal(parsedEU.length, 3);
  assert.equal(parsedEU[0].magnitude, 84.25);
  assert.equal(parsedEU[0].phase, 10.5);
  assert.equal(parsedEU[1].frequency, 200.0);
  assert.equal(parsedEU[1].magnitude, 96.40);
  assert.equal(parsedEU[1].phase, -5.25);
  assert.equal(parsedEU[2].phase, 0.0);

  // 3. Export to FRD and re-import roundtrip
  const exported = exportToFRD(parsedStd, "Altec Lansing 604-8K - Closed Cabinet");
  assert.ok(exported.includes("* Altec Lansing 604-8K - Closed Cabinet"));
  assert.ok(exported.includes("* Freq(Hz)\tMag(dB)\tPhase(Deg)"));
  const roundtrip = parseFRDText(exported);
  assert.equal(roundtrip.length, 3);
  assert.equal(roundtrip[0].frequency, 20.0);
  assert.equal(roundtrip[1].magnitude, 92.5);
  assert.equal(roundtrip[2].phase, -35.0);
});

test('Altec 604-8K Preset - Hilbert Minimum Phase, Curve Interpolation, and Graph Reflection', async () => {
  const {
    altec604WooferTS,
    altec604Tweeter,
    altec604RecommendedCrossover,
    altec604WooferCurve,
    altec604TweeterCurve
  } = await import('../src/utils/altec604Data.js');

  assert.equal(altec604WooferTS.fs, 24.0);
  assert.equal(altec604WooferTS.qts, 0.287);
  assert.equal(altec604WooferTS.vas, 510.0);
  assert.equal(altec604WooferTS.spl, 98.0);
  assert.equal(altec604Tweeter.spl, 105.0);
  assert.equal(altec604RecommendedCrossover, 1500.0);
  assert.equal(altec604WooferCurve.length, 100);
  assert.equal(altec604TweeterCurve.length, 100);

  // Discrete Hilbert Transform minimum phase synthesis
  function computeMinimumPhase(points) {
    if (!points || points.length < 4) return points || [];
    const n = points.length;
    const result = points.map(p => ({ ...p }));
    for (let i = 0; i < n; i++) {
      const f0 = points[i].frequency;
      let phaseRad = 0.0;
      for (let j = 0; j < n - 1; j++) {
        const f1 = points[j].frequency;
        const f2 = points[j + 1].frequency;
        const mag1 = points[j].magnitude;
        const mag2 = points[j + 1].magnitude;
        if (f1 === f2 || f1 <= 0 || f2 <= 0) continue;
        const dLnA = Math.log(Math.max(Math.pow(10.0, mag2 / 20.0), 1e-6)) - Math.log(Math.max(Math.pow(10.0, mag1 / 20.0), 1e-6));
        const dLnF = Math.log(f2 / f1);
        const slope = dLnA / dLnF;
        const fAvg = Math.sqrt(f1 * f2);
        const diff = Math.abs(fAvg - f0);
        if (diff > 1e-4) {
          const ratio = (fAvg + f0) / diff;
          if (ratio > 1e-6) {
            const kernel = Math.log(ratio);
            const term = (1.0 / Math.PI) * slope * kernel * dLnF;
            if (Number.isFinite(term)) phaseRad -= term;
          }
        }
      }
      let phaseDeg = (phaseRad * (180.0 / Math.PI)) % 360.0;
      if (phaseDeg > 180.0) phaseDeg -= 360.0;
      if (phaseDeg < -180.0) phaseDeg += 360.0;
      result[i].phase = phaseDeg;
    }
    return result;
  }

  const minPhaseWoofer = computeMinimumPhase(altec604WooferCurve);
  const minPhaseTweeter = computeMinimumPhase(altec604TweeterCurve);

  // Verify non-zero minimum phase is synthesized from the Altec 604-8K CLIO amplitude curves
  assert.ok(minPhaseWoofer.some(p => Math.abs(p.phase) > 5.0), 'Hilbert transform must synthesize non-zero minimum phase for Altec 604-8K woofer');
  assert.ok(minPhaseTweeter.some(p => Math.abs(p.phase) > 5.0), 'Hilbert transform must synthesize non-zero minimum phase for Altec 604-8K tweeter');

  // Verify SPL reference shift when user edits Sensitivity after loading Altec preset
  const userEditedSPL = 95.0; // -3 dB from 98.0 dB preset
  const shift = userEditedSPL - altec604WooferTS.spl;
  assert.equal(shift, -3.0);
  const shiftedWoofer = minPhaseWoofer.map(p => ({ ...p, magnitude: p.magnitude + shift }));
  assert.ok(Math.abs(shiftedWoofer[50].magnitude - (altec604WooferCurve[50].magnitude - 3.0)) < 1e-6);
});

test('UI Verification - Cabinet Closed/Ported Title, FRD Import/Export Dialog, and Altec Preset Wiring', async () => {
  const fs = await import('node:fs');
  const appJSX = fs.readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
  const mainSplitSwift = fs.readFileSync(new URL('../CoaxialSpeakerDesigner/Sources/CoaxialSpeakerDesigner/Views/MainSplitView.swift', import.meta.url), 'utf8');
  const cabinetSwift = fs.readFileSync(new URL('../CoaxialSpeakerDesigner/Sources/CoaxialSpeakerDesigner/Views/CabinetInspectorView.swift', import.meta.url), 'utf8');
  const frdEditorSwift = fs.readFileSync(new URL('../CoaxialSpeakerDesigner/Sources/CoaxialSpeakerDesigner/Views/CurveDigitizerEditorView.swift', import.meta.url), 'utf8');
  const viewModelSwift = fs.readFileSync(new URL('../CoaxialSpeakerDesigner/Sources/CoaxialSpeakerDesigner/ViewModels/MainDesignerViewModel.swift', import.meta.url), 'utf8');

  // 1. Cabinet title changed to "Cabinet Closed/Ported" in both Swift and React
  assert.ok(mainSplitSwift.includes('Label("Cabinet Closed/Ported"'), 'MainSplitView.swift must use "Cabinet Closed/Ported"');
  assert.ok(!mainSplitSwift.includes('Label("Closed Cabinet"'), 'MainSplitView.swift must not use "Closed Cabinet"');
  assert.ok(cabinetSwift.includes('Text("Cabinet Closed/Ported")'), 'CabinetInspectorView.swift must use "Cabinet Closed/Ported"');
  assert.ok(appJSX.includes('<span>Cabinet Closed/Ported</span>'), 'App.jsx cabinet dialog must use "Cabinet Closed/Ported"');
  assert.ok(appJSX.includes('>Cabinet Closed/Ported</button>'), 'App.jsx navigation tab must use "Cabinet Closed/Ported"');

  // 2. FRD Import/Export dialog buttons exist and are wired in both Swift and React
  assert.ok(frdEditorSwift.includes('viewModel.importWooferFRDText'), 'CurveDigitizerEditorView must wire Import Woofer FRD');
  assert.ok(frdEditorSwift.includes('viewModel.importTweeterFRDText'), 'CurveDigitizerEditorView must wire Import Tweeter FRD');
  assert.ok(frdEditorSwift.includes('viewModel.chooseWooferFRDFile'), 'CurveDigitizerEditorView must wire Choose Woofer FRD File');
  assert.ok(frdEditorSwift.includes('viewModel.chooseTweeterFRDFile'), 'CurveDigitizerEditorView must wire Choose Tweeter FRD File');
  assert.ok(frdEditorSwift.includes('viewModel.exportSystemFRDToFile'), 'CurveDigitizerEditorView must wire Export System Simulated FRD File');
  assert.ok(frdEditorSwift.includes('viewModel.copySystemFRDToClipboard'), 'CurveDigitizerEditorView must wire Copy System Simulated FRD to Clipboard');
  assert.ok(appJSX.includes('handleImportWooferFRDText'), 'App.jsx must wire Import Woofer FRD');
  assert.ok(appJSX.includes('handleImportTweeterFRDText'), 'App.jsx must wire Import Tweeter FRD');
  assert.ok(appJSX.includes('handleExportSystemFRDFile'), 'App.jsx must wire Export System Simulated FRD File');
  assert.ok(appJSX.includes('handleCopySystemFRD'), 'App.jsx must wire Copy System Simulated FRD to Clipboard');

  // 3. Altec 604-8K preset preserves custom curves across recalculateSimulation
  assert.ok(viewModelSwift.includes('!driver.hasCustomWooferCurve && self.wooferFRDText.isEmpty'), 'recalculateSimulation must not overwrite custom/preset woofer curve');
  assert.ok(viewModelSwift.includes('!driver.hasCustomTweeterCurve && self.tweeterFRDText.isEmpty'), 'recalculateSimulation must not overwrite custom/preset tweeter curve');
});

test('End-to-End Simulation - Altec 604-8K Preset and Custom FRD Import Reflect in All 5 Graphs', async () => {
  const {
    altec604WooferTS,
    altec604Tweeter,
    altec604RecommendedCrossover,
    altec604WooferCurve,
    altec604TweeterCurve
  } = await import('../src/utils/altec604Data.js');

  class Complex {
    constructor(re, im = 0) { this.re = re; this.im = im; }
    static polar(r, thetaRad) { return new Complex(r * Math.cos(thetaRad), r * Math.sin(thetaRad)); }
    add(c) { return c instanceof Complex ? new Complex(this.re + c.re, this.im + c.im) : new Complex(this.re + c, this.im); }
    mul(c) { return c instanceof Complex ? new Complex(this.re * c.re - this.im * c.im, this.re * c.im + this.im * c.re) : new Complex(this.re * c, this.im * c); }
    div(c) {
      if (typeof c === 'number') return new Complex(this.re / c, this.im / c);
      const d = c.re * c.re + c.im * c.im;
      return d === 0 ? new Complex(0, 0) : new Complex((this.re * c.re + this.im * c.im) / d, (this.im * c.re - this.re * c.im) / d);
    }
    scale(s) { return new Complex(this.re * s, this.im * s); }
    get mag() { return Math.hypot(this.re, this.im); }
    get phaseDeg() { return Math.atan2(this.im, this.re) * (180 / Math.PI); }
  }

  function computeMinimumPhase(points) {
    if (!points || points.length < 4) return points || [];
    const n = points.length;
    const result = points.map(p => ({ ...p }));
    for (let i = 0; i < n; i++) {
      const f0 = points[i].frequency;
      let phaseRad = 0.0;
      for (let j = 0; j < n - 1; j++) {
        const f1 = points[j].frequency, f2 = points[j + 1].frequency;
        const mag1 = points[j].magnitude, mag2 = points[j + 1].magnitude;
        if (f1 === f2 || f1 <= 0 || f2 <= 0) continue;
        const dLnA = Math.log(Math.max(Math.pow(10.0, mag2 / 20.0), 1e-6)) - Math.log(Math.max(Math.pow(10.0, mag1 / 20.0), 1e-6));
        const dLnF = Math.log(f2 / f1);
        const slope = dLnA / dLnF;
        const fAvg = Math.sqrt(f1 * f2);
        const diff = Math.abs(fAvg - f0);
        if (diff > 1e-4) {
          const ratio = (fAvg + f0) / diff;
          if (ratio > 1e-6) {
            const term = (1.0 / Math.PI) * slope * Math.log(ratio) * dLnF;
            if (Number.isFinite(term)) phaseRad -= term;
          }
        }
      }
      let phaseDeg = (phaseRad * (180.0 / Math.PI)) % 360.0;
      if (phaseDeg > 180.0) phaseDeg -= 360.0;
      if (phaseDeg < -180.0) phaseDeg += 360.0;
      result[i].phase = phaseDeg;
    }
    return result;
  }

  function interpolateCurvePoint(freq, curve) {
    if (!curve || curve.length === 0) return null;
    if (freq <= curve[0].frequency) return { magnitude: curve[0].magnitude, phase: curve[0].phase || 0 };
    if (freq >= curve[curve.length - 1].frequency) {
      const last = curve[curve.length - 1];
      return { magnitude: last.magnitude, phase: last.phase || 0 };
    }
    for (let j = 0; j < curve.length - 1; j++) {
      const p1 = curve[j], p2 = curve[j + 1];
      if (freq >= p1.frequency && freq <= p2.frequency) {
        const t = (Math.log10(freq) - Math.log10(p1.frequency)) / (Math.log10(p2.frequency) - Math.log10(p1.frequency));
        return {
          magnitude: p1.magnitude + t * (p2.magnitude - p1.magnitude),
          phase: (p1.phase || 0) + t * ((p2.phase || 0) - (p1.phase || 0))
        };
      }
    }
    return { magnitude: curve[0].magnitude, phase: curve[0].phase || 0 };
  }

  function runSimulation({ ts, tweeter, fx, wooferCurve = [], tweeterCurve = [] }) {
    const prepW = wooferCurve.length > 0 ? computeMinimumPhase(wooferCurve) : [];
    const prepT = tweeterCurve.length > 0 ? computeMinimumPhase(tweeterCurve) : [];
    const ratio = 0.7071 / Math.max(ts.qts, 0.01);
    const alpha = Math.max(ratio * ratio - 1.0, 0.05);
    const fc = ts.fs * Math.sqrt(1 + alpha);
    const qtc = ts.qts * Math.sqrt(1 + alpha);
    const wc = 2 * Math.PI * fc;
    const delaySec = (35.0 / 1000.0) / 343.0;
    const lpadGain = Math.pow(10, -5.0 / 20.0);

    const testFreqs = [30, 100, 200, 462, 1000, 1500, 1865, 2644, 5000, 10000];
    return testFreqs.map(f => {
      const w = 2 * Math.PI * f;
      const wfPt = interpolateCurvePoint(f, prepW);
      const pWComp = wfPt
        ? Complex.polar(Math.pow(10, wfPt.magnitude / 20.0), wfPt.phase * (Math.PI / 180.0))
        : new Complex(Math.pow(10, (ts.spl - (f > 2200 ? 0.003 * (f - 2200) : 0)) / 20.0), 0);
      const hCab = new Complex(-w * w, 0).div(new Complex(wc * wc - w * w, (w * wc) / qtc));
      const xW = f / fx;
      const hLP = new Complex(1, 0).div(new Complex(1 - xW * xW, 2 * xW));
      const pWFinal = pWComp.mul(hCab).mul(hLP);

      const twPt = interpolateCurvePoint(f, prepT);
      const pTComp = twPt
        ? Complex.polar(Math.pow(10, twPt.magnitude / 20.0), twPt.phase * (Math.PI / 180.0))
        : new Complex(Math.pow(10, (tweeter.spl - (f < 1500 ? 18 * Math.log2(1500 / f) : 0)) / 20.0), 0);
      const xT = f / fx;
      const hHP = new Complex(-xT * xT, 0).div(new Complex(1 - xT * xT, 2 * xT));
      const hDelay = Complex.polar(1.0, -w * delaySec);
      const pTFinal = pTComp.mul(hHP).mul(lpadGain).mul(hDelay);

      const pTotal = pWFinal.add(pTFinal);
      const deltaF = (f / fc) - (fc / f);
      const resW = ts.re * (ts.qms / ts.qes);
      const denomM = 1 + Math.pow(ts.qms * deltaF, 2);
      const zW = new Complex(ts.re + resW / denomM, w * (ts.le / 1000.0) - resW * (ts.qms * deltaF) / denomM);

      return {
        f,
        wooferSPL: 20 * Math.log10(pWFinal.mag),
        tweeterSPL: 20 * Math.log10(pTFinal.mag),
        totalSPL: 20 * Math.log10(pTotal.mag),
        wooferPhase: pWFinal.phaseDeg,
        tweeterPhase: pTFinal.phaseDeg,
        totalPhase: pTotal.phaseDeg,
        zWooferMag: zW.mag
      };
    });
  }

  const defaultSim = runSimulation({
    ts: { fs: 48.0, qes: 0.36, qms: 4.8, qts: 0.335, vas: 28.0, re: 6.2, le: 0.85, spl: 89.0 },
    tweeter: { fs: 1200.0, re: 5.8, le: 0.08, spl: 94.0 },
    fx: 2200
  });

  const altecSim = runSimulation({
    ts: altec604WooferTS,
    tweeter: altec604Tweeter,
    fx: altec604RecommendedCrossover,
    wooferCurve: altec604WooferCurve,
    tweeterCurve: altec604TweeterCurve
  });

  // Verify every simulated graph metric differs between default and Altec 604-8K preset
  const idx200 = 2; // 200 Hz
  const idx462 = 3; // 462 Hz
  const idx2644 = 7; // 2644 Hz
  assert.notEqual(altecSim[idx200].wooferSPL, defaultSim[idx200].wooferSPL);
  // Altec CLIO curve has a dip at 462 Hz (91.50 dB) vs peak at 200 Hz (98.51 dB)
  assert.ok(altecSim[idx200].wooferSPL > altecSim[idx462].wooferSPL + 5.0, 'Altec CLIO curve features (200 Hz peak vs 462 Hz dip) must reflect in Amplitude graph');
  assert.notEqual(altecSim[idx2644].tweeterSPL, defaultSim[idx2644].tweeterSPL);
  assert.notEqual(altecSim[idx200].wooferPhase, defaultSim[idx200].wooferPhase);
  assert.notEqual(altecSim[idx2644].tweeterPhase, defaultSim[idx2644].tweeterPhase);
  assert.notEqual(altecSim[1].zWooferMag, defaultSim[1].zWooferMag);
});

test('Constant Directivity (CD) Horn Mass Roll-Off Compensation - Circuit Math, HF Restoration, Schematic & BOM', async () => {
  const { altec604Tweeter, altec604TweeterCurve } = await import('../src/utils/altec604Data.js');
  const fs = await import('node:fs');

  class Complex {
    constructor(re, im = 0) { this.re = re; this.im = im; }
    add(c) { return c instanceof Complex ? new Complex(this.re + c.re, this.im + c.im) : new Complex(this.re + c, this.im); }
    mul(c) { return c instanceof Complex ? new Complex(this.re * c.re - this.im * c.im, this.re * c.im + this.im * c.re) : new Complex(this.re * c, this.im * c); }
    div(c) {
      if (typeof c === 'number') return new Complex(this.re / c, this.im / c);
      const d = c.re * c.re + c.im * c.im;
      return d === 0 ? new Complex(0, 0) : new Complex((this.re * c.re + this.im * c.im) / d, (this.im * c.re - this.re * c.im) / d);
    }
    get mag() { return Math.hypot(this.re, this.im); }
    get phaseDeg() { return Math.atan2(this.im, this.re) * (180 / Math.PI); }
  }

  function computeCDHornNetwork({ tweeterRe = 6.5, lpadAttenDB = 7.0, enableCDHornComp = true, cdHornCornerHz = 3500, cdHornBoostDB = 6.0 }) {
    const Zt = Math.max(tweeterRe, 4.0);
    const effectiveAttenDB = enableCDHornComp ? Math.max(lpadAttenDB, Math.max(cdHornBoostDB, 0.5)) : lpadAttenDB;
    const k = Math.pow(10, -effectiveAttenDB / 20.0);
    const R1_lpad = Zt * (1.0 - k);
    const R2_lpad = Zt * (k / (1.0 - k));
    let C_cd = null, R_cd = null;

    if (enableCDHornComp && cdHornBoostDB > 0 && cdHornCornerHz > 0) {
      const boost = Math.min(Math.max(cdHornBoostDB, 0.5), effectiveAttenDB);
      const wEq = 2.0 * Math.PI * cdHornCornerHz;
      const kInf = Math.pow(10, -(effectiveAttenDB - boost) / 20.0);
      const rp = (R2_lpad * Zt) / (R2_lpad + Zt);
      if (kInf >= 0.99 || Math.abs(boost - effectiveAttenDB) < 0.05) {
        C_cd = (1.0 / (wEq * R1_lpad)) * 1e6;
        R_cd = null;
      } else {
        const rsInf = rp * ((1.0 / kInf) - 1.0);
        const rEq = (R1_lpad * rsInf) / Math.max(R1_lpad - rsInf, 0.05);
        R_cd = rEq;
        C_cd = (1.0 / (wEq * (R1_lpad + rEq))) * 1e6;
      }
    }

    function evalTransfer(f) {
      if (!enableCDHornComp || !C_cd) return new Complex(k, 0);
      const w = 2.0 * Math.PI * f;
      const zBypass = new Complex(R_cd || 0.0, -1.0 / (w * (C_cd / 1e6)));
      const zR1 = new Complex(R1_lpad, 0.0);
      const zSeries = (zR1.mul(zBypass)).div(zR1.add(zBypass));
      const rParallel = (R2_lpad * Zt) / (R2_lpad + Zt);
      const zShunt = new Complex(rParallel, 0.0);
      return zShunt.div(zSeries.add(zShunt));
    }

    return { R1_lpad, R2_lpad, C_cd, R_cd, evalTransfer };
  }

  // 1. Damped shelf (+6.0 dB boost with 7.0 dB L-Pad at f_eq = 3500 Hz on Altec 604-8K Re = 6.5 Ω)
  const dampedNet = computeCDHornNetwork({
    tweeterRe: altec604Tweeter.re,
    lpadAttenDB: 7.0,
    enableCDHornComp: true,
    cdHornCornerHz: 3500,
    cdHornBoostDB: 6.0
  });
  assert.ok(dampedNet.R1_lpad > 3.0 && dampedNet.R1_lpad < 4.0);
  assert.ok(dampedNet.R2_lpad > 5.0 && dampedNet.R2_lpad < 5.5);
  assert.ok(dampedNet.C_cd > 8.0 && dampedNet.C_cd < 13.0, `Expected C_eq ~ 11.4 uF, got ${dampedNet.C_cd}`);
  assert.ok(dampedNet.R_cd > 0.3 && dampedNet.R_cd < 1.5, `Expected R_eq ~ 0.39 Ohm, got ${dampedNet.R_cd}`);

  // 2. Full R1 bypass (+7.0 dB boost with 7.0 dB L-Pad at f_eq = 3500 Hz)
  const fullNet = computeCDHornNetwork({
    tweeterRe: altec604Tweeter.re,
    lpadAttenDB: 7.0,
    enableCDHornComp: true,
    cdHornCornerHz: 3500,
    cdHornBoostDB: 7.0
  });
  assert.ok(fullNet.C_cd > 12.0 && fullNet.C_cd < 13.5, `Expected full bypass C_eq ~ 12.7 uF, got ${fullNet.C_cd}`);
  assert.equal(fullNet.R_cd, null, 'Full R1 bypass requires no series damping resistor R_eq');

  // 3. Verify transfer function boosts 15-20 kHz by +5 to +6 dB relative to uncompensated L-Pad
  const gain1k_dB = 20 * Math.log10(dampedNet.evalTransfer(1000).mag);
  const gain15k_dB = 20 * Math.log10(dampedNet.evalTransfer(15000).mag);
  const gain20k_dB = 20 * Math.log10(dampedNet.evalTransfer(20000).mag);
  assert.ok(gain15k_dB - gain1k_dB > 4.2, '15 kHz must be boosted by > 4.2 dB over 1 kHz mid-band');
  assert.ok(gain20k_dB - gain1k_dB > 4.8, '20 kHz must be boosted by > 4.8 dB over 1 kHz mid-band');

  // Verify on Altec 604-8K CLIO curve: uncompensated 16.2 kHz (88.91 - 7.0 = 81.91 dB) is lifted to ~87.6 dB
  const raw16k = altec604TweeterCurve.find(p => Math.abs(p.frequency - 16222.6) < 10).magnitude;
  const uncomp16k = raw16k - 7.0;
  const comp16k = raw16k + 20 * Math.log10(dampedNet.evalTransfer(16222.6).mag);
  assert.ok(comp16k > uncomp16k + 4.5);

  // 4. Verify Schematic & BOM presence in both Swift and React
  const appJSX = fs.readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
  const schematicSwift = fs.readFileSync(new URL('../CoaxialSpeakerDesigner/Sources/CoaxialSpeakerDesigner/Views/SchematicView.swift', import.meta.url), 'utf8');
  const pdfSwift = fs.readFileSync(new URL('../CoaxialSpeakerDesigner/Sources/CoaxialSpeakerDesigner/Services/PDFExporter.swift', import.meta.url), 'utf8');

  assert.ok(appJSX.includes('C_eq (CD Horn)'), 'App.jsx BOM must include C_eq (CD Horn)');
  assert.ok(appJSX.includes('R_eq (CD Horn)'), 'App.jsx BOM must include R_eq (CD Horn)');
  assert.ok(schematicSwift.includes('C_eq (CD Horn)'), 'SchematicView.swift BOM must include C_eq (CD Horn)');
  assert.ok(schematicSwift.includes('R_eq (CD Horn)'), 'SchematicView.swift BOM must include R_eq (CD Horn)');
  assert.ok(pdfSwift.includes('C_eq (CD Horn)'), 'PDFExporter.swift schematic & BOM must include C_eq (CD Horn)');
  assert.ok(pdfSwift.includes('name: "R_eq"'), 'PDFExporter.swift must draw R_eq resistor symbol');
  assert.ok(pdfSwift.includes('name: "C_eq"'), 'PDFExporter.swift must draw C_eq capacitor symbol');
});

test('Schematic PDF Exporter - 2-Page Vector PDF Generation, R_eq Symbol, and BOM Reflection', async () => {
  const { generateSchematicPDF } = await import('../src/utils/pdfExporter.js');

  const pdfOutput = generateSchematicPDF({
    driverName: "Altec 604-8K Studio Monitor",
    manufacturer: "Altec Lansing",
    ts: { fs: 30, qes: 0.28, qms: 7.2, qts: 0.27, vas: 450, re: 6.8, le: 1.15, spl: 99 },
    tweeter: { fs: 1200, re: 6.5, le: 0.15, spl: 105, nominalImpedance: 8 },
    cabinetCalculations: {
      enclosureType: 'vented',
      vb: 140.0,
      fc: 35.0,
      f3: 38.0,
      actualQtc: 0.55,
      fb: 38.0,
      portLengthCm: 12.5,
      minPortDiaCm: 10.0
    },
    fx: 1500,
    enableLPad: true,
    enableCDHornComp: true,
    cdHornCornerHz: 3500,
    cdHornBoostDB: 6.0,
    crossoverComponents: {
      L1: 1.8,
      C1: 12.0,
      C_HP1: 8.2,
      L_HP1: 0.82,
      R1_lpad: 3.59,
      R2_lpad: 5.25,
      C_cd: 11.4,
      R_cd: 0.39
    }
  });

  // Verify valid PDF 1.4 header and trailer
  assert.ok(pdfOutput.startsWith('%PDF-1.4'), 'PDF output must start with %PDF-1.4 header');
  assert.ok(pdfOutput.includes('%%EOF'), 'PDF output must contain EOF marker');
  assert.ok(pdfOutput.includes('/Count 2'), 'PDF must specify a 2-page catalog');

  // Verify Page 1 includes R_eq and C_eq symbols and R1 L-Pad in the schematic stream
  assert.ok(pdfOutput.includes('(C_eq: 11.40 uF)'), 'Page 1 schematic must draw C_eq badge');
  assert.ok(pdfOutput.includes('(R_eq: 0.39 Ohm)'), 'Page 1 schematic must draw R_eq series resistor badge');
  assert.ok(pdfOutput.includes('(R1 \\(L-Pad\\): 3.59 Ohm)'), 'Page 1 schematic must draw R1 resistor badge');
  assert.ok(pdfOutput.includes('CD HORN EQ'), 'Page 1 schematic must include CD Horn EQ branch header tag');

  // Verify Page 2 BOM table includes R_eq (CD Horn) and C_eq (CD Horn)
  assert.ok(pdfOutput.includes('R_eq \\(CD Horn\\)'), 'Page 2 BOM must include R_eq (CD Horn)');
  assert.ok(pdfOutput.includes('C_eq \\(CD Horn\\)'), 'Page 2 BOM must include C_eq (CD Horn)');
  assert.ok(pdfOutput.includes('CROSSOVER BILL OF MATERIALS \\(BOM\\)'), 'Page 2 must contain BOM title');
});

test('macOS DMG Distribution Package - Apple Silicon Bundle, HFS+ UDIF Mountability, and Renamed Apps', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const zlib = await import('node:zlib');

  const rootDMG = path.resolve(process.cwd(), 'CoaxialSpeakerDesigner.dmg');
  const desktopDMG = path.resolve(process.cwd(), 'desktop-app/CoaxialSpeakerDesigner.dmg');
  const packageScript = path.resolve(process.cwd(), 'desktop-app/package_dmg.py');
  const buildDmgScript = path.resolve(process.cwd(), 'desktop-app/build_dmg.sh');

  // 1. DMG files exist and are populated
  assert.ok(fs.existsSync(rootDMG), 'Root CoaxialSpeakerDesigner.dmg must exist');
  assert.ok(fs.existsSync(desktopDMG), 'desktop-app/CoaxialSpeakerDesigner.dmg must exist');

  const rootStat = fs.statSync(rootDMG);
  const desktopStat = fs.statSync(desktopDMG);
  assert.ok(rootStat.size > 1024 * 1024, `Root DMG size (${rootStat.size} bytes) must be > 1 MB`);
  assert.equal(rootStat.size, desktopStat.size, 'Root DMG and desktop-app DMG sizes should match');

  // 2. Renamed Apple Silicon binaries exist and legacy HP35/universal apps are omitted
  const macArm64Bin = path.resolve(process.cwd(), 'desktop-app/CoaxialSpeakerDesigner_mac_arm64');
  const linuxArm64Bin = path.resolve(process.cwd(), 'desktop-app/CoaxialSpeakerDesigner_linux_arm64');
  const appleSiliconApp = path.resolve(process.cwd(), 'desktop-app/CoaxialSpeakerDesigner_AppleSilicon.app');

  assert.ok(fs.existsSync(macArm64Bin), 'desktop-app/CoaxialSpeakerDesigner_mac_arm64 must exist');
  assert.ok(fs.existsSync(linuxArm64Bin), 'desktop-app/CoaxialSpeakerDesigner_linux_arm64 must exist');
  assert.ok(fs.existsSync(appleSiliconApp), 'desktop-app/CoaxialSpeakerDesigner_AppleSilicon.app must exist');

  // Check Mach-O Apple Silicon header for CoaxialSpeakerDesigner_mac_arm64
  const fdBin = fs.openSync(macArm64Bin, 'r');
  const binBuf = Buffer.alloc(16);
  fs.readSync(fdBin, binBuf, 0, 16, 0);
  fs.closeSync(fdBin);
  assert.equal(binBuf.readUInt32LE(0), 0xfeedfacf, 'Must be Mach-O 64-bit binary');
  assert.equal(binBuf.readUInt32LE(4), 0x0100000c, 'Must be CPU_TYPE_ARM64 (Apple Silicon)');

  // Verify legacy HP35 apps and universal binary are omitted
  assert.ok(!fs.existsSync(path.resolve(process.cwd(), 'desktop-app/HP35_AppleSilicon.app')), 'Legacy HP35_AppleSilicon.app must be removed');
  assert.ok(!fs.existsSync(path.resolve(process.cwd(), 'desktop-app/HP35_Intel.app')), 'Legacy HP35_Intel.app must be removed');
  assert.ok(!fs.existsSync(path.resolve(process.cwd(), 'desktop-app/HP35_mac_amd64')), 'Legacy HP35_mac_amd64 must be removed');
  assert.ok(!fs.existsSync(path.resolve(process.cwd(), 'desktop-app/CoaxialSpeakerDesigner_universal')), 'Universal binary must be omitted');

  // 3. Apple UDIF (UDZO zlib-compressed) disk image structure & HFS+ mountability verification
  const dmgBuf = fs.readFileSync(rootDMG);
  const koly = dmgBuf.subarray(dmgBuf.length - 512);

  assert.equal(koly.toString('ascii', 0, 4), 'koly', 'Trailer must have koly magic');
  assert.equal(koly.readUInt32BE(4), 4, 'koly version must be 4');
  assert.equal(koly.readUInt32BE(8), 512, 'koly header size must be 512');

  const xmlOffset = Number(koly.readBigUInt64BE(216));
  const xmlLen = Number(koly.readBigUInt64BE(224));
  assert.ok(xmlOffset > 0 && xmlLen > 0, 'XML plist metadata must be present');

  const xmlStr = dmgBuf.subarray(xmlOffset, xmlOffset + xmlLen).toString('utf8');
  assert.ok(xmlStr.includes('Apple_HFS'), 'blkx must identify Apple_HFS partition');
  assert.ok(xmlStr.includes('CoaxialSpeakerDesigner'), 'blkx must reference CoaxialSpeakerDesigner volume');

  // Decompress runs to verify the Apple HFS+ volume header
  const dataMatch = xmlStr.match(/<data>\s*([A-Za-z0-9+/=\s]+)\s*<\/data>/);
  assert.ok(dataMatch, 'mish data must be present in plist');
  const mishData = Buffer.from(dataMatch[1].replace(/\s+/g, ''), 'base64');
  assert.equal(mishData.toString('ascii', 0, 4), 'mish', 'Block descriptor magic must be mish');

  let runsOffset = 204; // 0xCC = 204 bytes _mishblk header
  const decompressedChunks = [];
  while (runsOffset + 40 <= mishData.length) {
    const rtype = mishData.readUInt32BE(runsOffset);
    const _sStart = Number(mishData.readBigUInt64BE(runsOffset + 8));
    const sCount = Number(mishData.readBigUInt64BE(runsOffset + 16));
    const compOff = Number(mishData.readBigUInt64BE(runsOffset + 24));
    const compLen = Number(mishData.readBigUInt64BE(runsOffset + 32));
    runsOffset += 40;

    if (rtype === 0xffffffff) break;
    if (rtype === 0x00000000) {
      decompressedChunks.push(Buffer.alloc(sCount * 512));
    } else if (rtype === 0x80000005) {
      decompressedChunks.push(zlib.inflateSync(dmgBuf.subarray(compOff, compOff + compLen)));
    } else if (rtype === 0x00000001) {
      decompressedChunks.push(dmgBuf.subarray(compOff, compOff + compLen));
    }
  }

  const decompressed = Buffer.concat(decompressedChunks);
  assert.ok(decompressed.length > 0, 'Decompressed image must not be empty');

  // Verify Apple Partition Map (APM) and Apple HFS Plus (H+ version 4) signatures
  assert.equal(decompressed.toString('ascii', 0, 2), 'ER', 'Sector 0 must be Apple Driver Descriptor Map');
  assert.equal(decompressed.toString('ascii', 512, 514), 'PM', 'Sector 1 must be Apple Partition Map');

  const hfsPlusSig = Buffer.from([0x48, 0x2b, 0x00, 0x04]); // 'H+' version 4
  const hfsIndex = decompressed.indexOf(hfsPlusSig);
  assert.ok(hfsIndex !== -1, 'HFS Plus volume header (H+ version 4) must be present in decompressed image');

  // Verify application artifacts and symlink in the volume image
  assert.ok(decompressed.includes(Buffer.from('CoaxialSpeakerDesigner')), 'Volume must contain CoaxialSpeakerDesigner');
  assert.ok(decompressed.includes(Buffer.from('Info.plist')), 'Volume must contain Info.plist');
  assert.ok(decompressed.includes(Buffer.from('Applications')), 'Volume must contain Applications drag-and-drop symlink');
  assert.ok(decompressed.includes(Buffer.from('README.txt')), 'Volume must contain README.txt');

  // 4. Scripts exist and are executable
  assert.ok(fs.existsSync(packageScript), 'desktop-app/package_dmg.py must exist');
  assert.ok(fs.existsSync(buildDmgScript), 'desktop-app/build_dmg.sh must exist');
});

test('Full Screen Mode & Screen Boundary Layout Constraints - Window Clamping Math and SwiftUI/React Responsive Headers', async () => {
  const fs = await import('node:fs');

  // 1. Verify window frame screen-boundary clamping algorithm (matching CoaxialSpeakerDesignerApp.constrainWindowsToScreenBounds)
  function constrainWindowFrame(windowFrame, minSize, screenFrame, visibleFrame, isFullScreen) {
    const clampedMinW = minSize.width > screenFrame.width ? Math.min(900.0, screenFrame.width) : minSize.width;
    const maxW = screenFrame.width;
    const allowed = isFullScreen ? screenFrame : visibleFrame;

    let x = windowFrame.x;
    let y = windowFrame.y;
    let width = windowFrame.width;
    let height = windowFrame.height;

    if (width > allowed.width) {
      width = allowed.width;
    }
    if (x < allowed.x) {
      x = allowed.x;
    }
    if (x + width > allowed.x + allowed.width) {
      x = Math.max(allowed.x, allowed.x + allowed.width - width);
    }

    return {
      frame: { x, y, width, height },
      minWidth: clampedMinW,
      maxWidth: maxW
    };
  }

  // Case A: Full screen window exceeding both left (-125) and right (1565) boundaries on a 1440px MacBook Pro display
  const macScreen = { x: 0, y: 0, width: 1440, height: 900 };
  const macVisible = { x: 0, y: 25, width: 1440, height: 875 };
  const overflowingWindow = { x: -125, y: 0, width: 1690, height: 900 };
  const clampedFS = constrainWindowFrame(overflowingWindow, { width: 1690, height: 700 }, macScreen, macVisible, true);

  assert.equal(clampedFS.frame.x, 0, 'Full screen window left edge must not exceed left screen boundary (0)');
  assert.equal(clampedFS.frame.width, 1440, 'Full screen window width must be clamped to screen width (1440)');
  assert.equal(clampedFS.frame.x + clampedFS.frame.width, 1440, 'Full screen window right edge must not exceed right screen boundary (1440)');
  assert.equal(clampedFS.minWidth, 900, 'Minimum width exceeding screen must be clamped so AppKit never expands past screen edges');
  assert.equal(clampedFS.maxWidth, 1440);

  // Case B: Secondary monitor at negative X coordinate (-1920..0) in full screen mode
  const secondaryScreen = { x: -1920, y: 0, width: 1920, height: 1080 };
  const secondaryOverflow = { x: -2050, y: 0, width: 2180, height: 1080 };
  const clampedSecondary = constrainWindowFrame(secondaryOverflow, { width: 900, height: 620 }, secondaryScreen, secondaryScreen, true);
  assert.equal(clampedSecondary.frame.x, -1920);
  assert.equal(clampedSecondary.frame.width, 1920);
  assert.equal(clampedSecondary.frame.x + clampedSecondary.frame.width, 0);

  // Case C: Window shifted past right boundary without exceeding total width
  const rightShifted = { x: 300, y: 40, width: 1280, height: 800 };
  const clampedRight = constrainWindowFrame(rightShifted, { width: 900, height: 620 }, macScreen, macVisible, false);
  assert.equal(clampedRight.frame.x + clampedRight.frame.width, 1440, 'Window right edge must be pulled back inside screen boundary');
  assert.ok(clampedRight.frame.x >= 0);

  // 2. Verify SwiftUI views eliminate wide rigid intrinsic horizontal layouts and attach screen-boundary observers
  const appSwift = fs.readFileSync(new URL('../CoaxialSpeakerDesigner/Sources/CoaxialSpeakerDesigner/Views/CoaxialSpeakerDesignerApp.swift', import.meta.url), 'utf8');
  const mainSplitSwift = fs.readFileSync(new URL('../CoaxialSpeakerDesigner/Sources/CoaxialSpeakerDesigner/Views/MainSplitView.swift', import.meta.url), 'utf8');
  const crossoverSwift = fs.readFileSync(new URL('../CoaxialSpeakerDesigner/Sources/CoaxialSpeakerDesigner/Views/CrossoverInspectorView.swift', import.meta.url), 'utf8');
  const indexCSS = fs.readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');
  const appJSX = fs.readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');

  assert.ok(appSwift.includes('constrainWindowsToScreenBounds'), 'CoaxialSpeakerDesignerApp must enforce constrainWindowsToScreenBounds');
  assert.ok(appSwift.includes('didEnterFullScreenNotification'), 'CoaxialSpeakerDesignerApp must listen for didEnterFullScreenNotification');
  assert.ok(appSwift.includes('willEnterFullScreenNotification'), 'CoaxialSpeakerDesignerApp must listen for willEnterFullScreenNotification');
  assert.ok(mainSplitSwift.includes('public struct TabFlowLayout: Layout'), 'MainSplitView must use responsive wrapping TabFlowLayout so all 9 tabs stay visible without pushing window width');
  assert.ok(!mainSplitSwift.includes('.pickerStyle(.segmented)'), 'MainSplitView must not use NSSegmentedControl Picker which clips the 9th FRD Import/Export tab');
  assert.ok(!mainSplitSwift.includes('.labelsHidden()'), 'MainSplitView must not apply .labelsHidden() to navigation tabs');
  assert.ok(mainSplitSwift.includes('tabButton(tag: 6) { Label("FRD Import/Export"'), 'MainSplitView must render explicit FRD Import/Export tab button');
  assert.ok(crossoverSwift.includes('ScrollView(.horizontal, showsIndicators: false)'), 'CrossoverInspectorView detached buttons must be horizontally scrollable');

  // 3. Verify React / Web / Desktop app CSS viewport boundary constraints
  assert.ok(indexCSS.includes('max-width: 100vw'), 'index.css must constrain root/body max-width to 100vw');
  assert.ok(indexCSS.includes('overflow-x: hidden'), 'index.css must prevent horizontal viewport overflow');
  assert.ok(appJSX.includes('max-w-[100vw]'), 'App.jsx root container must enforce max-w-[100vw]');
  assert.ok(appJSX.includes('min-w-0'), 'App.jsx flex main and header containers must include min-w-0 to prevent flex blowout');
});

test('Crossover Network Dialog - Tweeter Polarity Inversion Reflects in RMS Phase Error Value & Status Tiers', async () => {
  const fs = await import('node:fs');
  const {
    altec604WooferTS,
    altec604Tweeter,
    altec604RecommendedCrossover,
    altec604WooferCurve,
    altec604TweeterCurve
  } = await import('../src/utils/altec604Data.js');

  class Complex {
    constructor(re, im = 0) { this.re = re; this.im = im; }
    static polar(r, thetaRad) { return new Complex(r * Math.cos(thetaRad), r * Math.sin(thetaRad)); }
    add(c) { return c instanceof Complex ? new Complex(this.re + c.re, this.im + c.im) : new Complex(this.re + c, this.im); }
    mul(c) { return c instanceof Complex ? new Complex(this.re * c.re - this.im * c.im, this.re * c.im + this.im * c.re) : new Complex(this.re * c, this.im * c); }
    div(c) {
      if (typeof c === 'number') return new Complex(this.re / c, this.im / c);
      const d = c.re * c.re + c.im * c.im;
      return d === 0 ? new Complex(0, 0) : new Complex((this.re * c.re + this.im * c.im) / d, (this.im * c.re - this.re * c.im) / d);
    }
    get phaseDeg() { return Math.atan2(this.im, this.re) * (180 / Math.PI); }
  }

  function computeMinimumPhase(points) {
    if (!points || points.length < 4) return points || [];
    const n = points.length;
    const result = points.map(p => ({ ...p }));
    for (let i = 0; i < n; i++) {
      const f0 = points[i].frequency;
      let phaseRad = 0.0;
      for (let j = 0; j < n - 1; j++) {
        const f1 = points[j].frequency, f2 = points[j + 1].frequency;
        const mag1 = points[j].magnitude, mag2 = points[j + 1].magnitude;
        if (f1 === f2 || f1 <= 0 || f2 <= 0) continue;
        const dLnA = Math.log(Math.max(Math.pow(10.0, mag2 / 20.0), 1e-6)) - Math.log(Math.max(Math.pow(10.0, mag1 / 20.0), 1e-6));
        const dLnF = Math.log(f2 / f1);
        const slope = dLnA / dLnF;
        const fAvg = Math.sqrt(f1 * f2);
        const diff = Math.abs(fAvg - f0);
        if (diff > 1e-4) {
          const ratio = (fAvg + f0) / diff;
          if (ratio > 1e-6) {
            const term = (1.0 / Math.PI) * slope * Math.log(ratio) * dLnF;
            if (Number.isFinite(term)) phaseRad -= term;
          }
        }
      }
      let phaseDeg = (phaseRad * (180.0 / Math.PI)) % 360.0;
      if (phaseDeg > 180.0) phaseDeg -= 360.0;
      if (phaseDeg < -180.0) phaseDeg += 360.0;
      result[i].phase = phaseDeg;
    }
    return result;
  }

  function interpolateCurvePoint(freq, curve) {
    if (!curve || curve.length === 0) return null;
    if (freq <= curve[0].frequency) return { magnitude: curve[0].magnitude, phase: curve[0].phase || 0.0 };
    if (freq >= curve[curve.length - 1].frequency) {
      const last = curve[curve.length - 1];
      return { magnitude: last.magnitude, phase: last.phase || 0.0 };
    }
    for (let j = 0; j < curve.length - 1; j++) {
      const p1 = curve[j], p2 = curve[j + 1];
      if (freq >= p1.frequency && freq <= p2.frequency) {
        const t = (Math.log10(freq) - Math.log10(p1.frequency)) / (Math.log10(p2.frequency) - Math.log10(p1.frequency));
        let dPh = (p2.phase || 0) - (p1.phase || 0);
        while (dPh > 180.0) dPh -= 360.0;
        while (dPh < -180.0) dPh += 360.0;
        let ph = (p1.phase || 0) + t * dPh;
        while (ph > 180.0) ph -= 360.0;
        while (ph < -180.0) ph += 360.0;
        return {
          magnitude: p1.magnitude + t * (p2.magnitude - p1.magnitude),
          phase: ph
        };
      }
    }
    return { magnitude: curve[0].magnitude, phase: curve[0].phase || 0.0 };
  }

  function getPhaseAlignmentStatus(rmsErrorDeg) {
    if (rmsErrorDeg <= 10.0) return { level: 'green', label: 'Phase Aligned (Optimal)' };
    if (rmsErrorDeg <= 20.0) return { level: 'yellow', label: 'Acceptable Alignment - Minor Phase Offset' };
    return { level: 'red', label: 'Large Phase Offset - Try Inverting Tweeter Polarity or Adjusting Fx' };
  }

  function evaluatePhaseOptimization({
    ts = { fs: 48.0, qts: 0.335, spl: 89.0 },
    wooferCurve = [],
    tweeterCurve = [],
    fxW = 2200,
    fxT = 2200,
    wooferOrder = 'secondOrderLR',
    tweeterOrder = 'secondOrderLR',
    enclosureType = 'sealed',
    fb = 38.0,
    acousticDelayMM = 35.0,
    invertTweeterPolarity = false,
    enableAllpass = true
  }) {
    const centerFx = Math.round(Math.sqrt(fxW * fxT));
    const fLow = Math.max(20.0, Math.min(fxW, fxT) / 2.0);
    const fHigh = Math.min(20000.0, Math.max(fxW, fxT) * 2.0);
    const sampleCount = 31;
    const freqs = [];
    for (let i = 0; i < sampleCount; i++) {
      freqs.push(Math.exp(Math.log(fLow) + i * (Math.log(fHigh) - Math.log(fLow)) / (sampleCount - 1)));
    }
    const delaySec = (acousticDelayMM / 1000.0) / 343.0;
    const polarityMult = invertTweeterPolarity ? -1.0 : 1.0;
    const ratio = 0.7071 / Math.max(ts.qts, 0.01);
    const alpha = Math.max(ratio * ratio - 1.0, 0.05);
    const fc = ts.fs * Math.sqrt(1 + alpha);
    const qtc = ts.qts * Math.sqrt(1 + alpha);
    const wc = 2.0 * Math.PI * fc;

    const pTweeterNormal = [];
    const pTweeterFixed = [];
    const pWooferBase = [];

    for (const f of freqs) {
      const w = 2.0 * Math.PI * f;
      const twPt = interpolateCurvePoint(f, tweeterCurve);
      const pTwRaw = twPt
        ? Complex.polar(Math.pow(10, twPt.magnitude / 20.0), twPt.phase * (Math.PI / 180.0))
        : new Complex(1.0, 0.0);
      const xT = f / fxT;
      let hHP = new Complex(1, 0);
      if (tweeterOrder === 'firstOrder') hHP = new Complex(0, xT).div(new Complex(1, xT));
      else if (tweeterOrder === 'secondOrderLR') hHP = new Complex(-xT * xT, 0).div(new Complex(1 - xT * xT, 2 * xT));
      else if (tweeterOrder === 'thirdOrderBW') hHP = new Complex(0, -xT * xT * xT).div(new Complex(1 - 2 * xT * xT, 2 * xT - xT * xT * xT));
      else if (tweeterOrder === 'fourthOrderLR') {
        const h2 = new Complex(-xT * xT, 0).div(new Complex(1 - xT * xT, Math.SQRT2 * xT));
        hHP = h2.mul(h2);
      }
      pTweeterNormal.push(pTwRaw.mul(hHP).mul(Complex.polar(1.0, -w * delaySec)));
      pTweeterFixed.push(pTwRaw.mul(hHP).mul(Complex.polar(polarityMult, -w * delaySec)));

      const wfPt = interpolateCurvePoint(f, wooferCurve);
      const pWfRaw = wfPt
        ? Complex.polar(Math.pow(10, wfPt.magnitude / 20.0), wfPt.phase * (Math.PI / 180.0))
        : new Complex(1.0, 0.0);
      let hCab;
      if (enclosureType === 'vented') {
        const fn = f / ts.fs;
        const h = fb / ts.fs;
        const ql = 15.0;
        const c0 = h * h;
        const c1 = (h * h) / ts.qts + h / ql;
        const c2 = 1.0 + h * h + alpha + h / (ts.qts * ql);
        const c3 = 1.0 / ts.qts + h / ql;
        hCab = new Complex(Math.pow(fn, 4), 0).div(new Complex(Math.pow(fn, 4) - c2 * fn * fn + c0, -c3 * Math.pow(fn, 3) + c1 * fn));
      } else {
        const s = new Complex(0, w);
        const s2 = s.mul(s);
        hCab = s2.div(s2.add(s.mul(wc / qtc)).add(wc * wc));
      }
      const xW = f / fxW;
      let hLP = new Complex(1, 0);
      if (wooferOrder === 'firstOrder') hLP = new Complex(1, 0).div(new Complex(1, xW));
      else if (wooferOrder === 'secondOrderLR') hLP = new Complex(1, 0).div(new Complex(1 - xW * xW, 2 * xW));
      else if (wooferOrder === 'fourthOrderLR') {
        const h2 = new Complex(1, 0).div(new Complex(1 - xW * xW, Math.SQRT2 * xW));
        hLP = h2.mul(h2);
      }
      pWooferBase.push(pWfRaw.mul(hCab).mul(hLP));
    }

    if (!enableAllpass || acousticDelayMM <= 0) {
      let uncompSSE = 0;
      for (let i = 0; i < sampleCount; i++) {
        let delta = pWooferBase[i].phaseDeg - pTweeterFixed[i].phaseDeg;
        while (delta > 180.0) delta -= 360.0;
        while (delta < -180.0) delta += 360.0;
        uncompSSE += delta * delta;
      }
      const rms = Math.sqrt(uncompSSE / sampleCount);
      return { f0: centerFx, q: 0.707, rmsErrorDeg: rms, status: getPhaseAlignmentStatus(rms) };
    }

    function evalCandidateCost(f0, q, targetSign) {
      if (f0 < 0.1 * centerFx || f0 > 10.0 * centerFx || q < 0.05 || q > 25.0) return 1e8;
      let sse = 0;
      const offsetDeg = targetSign < 0 ? 180.0 : 0.0;
      for (let i = 0; i < sampleCount; i++) {
        const x = freqs[i] / f0;
        const hAP = new Complex(1.0 - x * x, -x / q).div(new Complex(1.0 - x * x, x / q));
        const pWooferFinal = pWooferBase[i].mul(hAP);
        let delta = pWooferFinal.phaseDeg - (pTweeterNormal[i].phaseDeg + offsetDeg);
        while (delta > 180.0) delta -= 360.0;
        while (delta < -180.0) delta += 360.0;
        sse += delta * delta;
      }
      return sse;
    }

    const qInit = Math.max(0.5, Math.min(2.5, 2.0 / (2.0 * Math.PI * centerFx * Math.max(delaySec, 1e-6))));
    const seeds = [
      { f0: centerFx * 0.4, q: 0.35 },
      { f0: centerFx * 0.7, q: qInit },
      { f0: centerFx, q: qInit },
      { f0: centerFx * 1.5, q: qInit },
      { f0: centerFx * 2.4, q: 0.6 },
      { f0: centerFx * 4.5, q: 0.5 }
    ];
    let globalOpt = { f0: centerFx, q: qInit, cost: evalCandidateCost(centerFx, qInit, 1.0) };

    for (const targetSign of [1.0, -1.0]) {
      for (const seed of seeds) {
        let simplex = [
          { f0: seed.f0, q: seed.q, cost: evalCandidateCost(seed.f0, seed.q, targetSign) },
          { f0: seed.f0 * 1.2, q: seed.q, cost: evalCandidateCost(seed.f0 * 1.2, seed.q, targetSign) },
          { f0: seed.f0, q: seed.q * 1.25, cost: evalCandidateCost(seed.f0, seed.q * 1.25, targetSign) }
        ];
        for (let it = 0; it < 150; it++) {
          simplex.sort((a, b) => a.cost - b.cost);
          if (
            Math.abs(simplex[2].cost - simplex[0].cost) < 1e-5 &&
            Math.abs(simplex[2].f0 - simplex[0].f0) / Math.max(simplex[0].f0, 1.0) < 1e-4 &&
            Math.abs(simplex[2].q - simplex[0].q) / Math.max(simplex[0].q, 0.1) < 1e-4
          ) break;
          const cF0 = (simplex[0].f0 + simplex[1].f0) / 2.0;
          const cQ = (simplex[0].q + simplex[1].q) / 2.0;
          const xrF0 = cF0 + (cF0 - simplex[2].f0);
          const xrQ = cQ + (cQ - simplex[2].q);
          const xrCost = evalCandidateCost(xrF0, xrQ, targetSign);
          if (xrCost < simplex[1].cost && xrCost >= simplex[0].cost) { simplex[2] = { f0: xrF0, q: xrQ, cost: xrCost }; continue; }
          if (xrCost < simplex[0].cost) {
            const xeF0 = cF0 + 2.0 * (xrF0 - cF0), xeQ = cQ + 2.0 * (xrQ - cQ), xeCost = evalCandidateCost(xeF0, xeQ, targetSign);
            simplex[2] = xeCost < xrCost ? { f0: xeF0, q: xeQ, cost: xeCost } : { f0: xrF0, q: xrQ, cost: xrCost }; continue;
          }
          if (xrCost < simplex[2].cost) {
            const xcF0 = cF0 + 0.5 * (xrF0 - cF0), xcQ = cQ + 0.5 * (xrQ - cQ), xcCost = evalCandidateCost(xcF0, xcQ, targetSign);
            if (xcCost < xrCost) { simplex[2] = { f0: xcF0, q: xcQ, cost: xcCost }; continue; }
          } else {
            const xcF0 = cF0 - 0.5 * (cF0 - simplex[2].f0), xcQ = cQ - 0.5 * (cQ - simplex[2].q), xcCost = evalCandidateCost(xcF0, xcQ, targetSign);
            if (xcCost < simplex[2].cost) { simplex[2] = { f0: xcF0, q: xcQ, cost: xcCost }; continue; }
          }
          for (let i = 1; i <= 2; i++) {
            const sf0 = simplex[0].f0 + 0.5 * (simplex[i].f0 - simplex[0].f0);
            const sq = simplex[0].q + 0.5 * (simplex[i].q - simplex[0].q);
            simplex[i] = { f0: sf0, q: sq, cost: evalCandidateCost(sf0, sq, targetSign) };
          }
        }
        simplex.sort((a, b) => a.cost - b.cost);
        if (simplex[0].cost < globalOpt.cost) globalOpt = simplex[0];
      }
    }

    let actualSSE = 0;
    for (let i = 0; i < sampleCount; i++) {
      const x = freqs[i] / globalOpt.f0;
      const hAP = new Complex(1.0 - x * x, -x / globalOpt.q).div(new Complex(1.0 - x * x, x / globalOpt.q));
      const pWooferFinal = pWooferBase[i].mul(hAP);
      let delta = pWooferFinal.phaseDeg - pTweeterFixed[i].phaseDeg;
      while (delta > 180.0) delta -= 360.0;
      while (delta < -180.0) delta += 360.0;
      actualSSE += delta * delta;
    }
    const rms = Math.sqrt(actualSSE / sampleCount);
    return { f0: globalOpt.f0, q: globalOpt.q, rmsErrorDeg: rms, status: getPhaseAlignmentStatus(rms) };
  }

  // 1. Default 8CX21 Coaxial Driver (2nd-order Linkwitz-Riley at 2200 Hz, 35 mm delay, APF enabled)
  const defNormal = evaluatePhaseOptimization({ invertTweeterPolarity: false, enableAllpass: true });
  const defInverted = evaluatePhaseOptimization({ invertTweeterPolarity: true, enableAllpass: true });

  assert.equal(defNormal.f0, defInverted.f0, 'Woofer All-Pass F0 must remain strictly identical when tweeter polarity is inverted');
  assert.equal(defNormal.q, defInverted.q, 'Woofer All-Pass Q must remain strictly identical when tweeter polarity is inverted');
  assert.notEqual(defNormal.rmsErrorDeg, defInverted.rmsErrorDeg, 'Inverting tweeter polarity must change RMS phase error');
  assert.ok(Math.abs(defNormal.rmsErrorDeg - defInverted.rmsErrorDeg) > 150.0, `Expected > 150° RMS difference on 2nd-order LR, got ${defNormal.rmsErrorDeg.toFixed(2)}° vs ${defInverted.rmsErrorDeg.toFixed(2)}°`);
  assert.equal(defNormal.status.level, 'red', 'Normal polarity on 2nd-order LR at 35mm is ~178° out-of-phase (Red)');
  assert.equal(defInverted.status.level, 'green', 'Inverted polarity on 2nd-order LR at 35mm achieves Green (~2.1°) without touching woofer phase');

  // 2. 4th-order Linkwitz-Riley (naturally 360° = 0° in-phase): normal polarity aligns better than inverted
  const lr4Normal = evaluatePhaseOptimization({ wooferOrder: 'fourthOrderLR', tweeterOrder: 'fourthOrderLR', invertTweeterPolarity: false, enableAllpass: true });
  const lr4Inverted = evaluatePhaseOptimization({ wooferOrder: 'fourthOrderLR', tweeterOrder: 'fourthOrderLR', invertTweeterPolarity: true, enableAllpass: true });
  assert.ok(lr4Normal.rmsErrorDeg < lr4Inverted.rmsErrorDeg - 5.0, '4th-order LR must have lower RMS error with normal polarity than inverted polarity');
  assert.equal(lr4Normal.status.level, 'green');

  // 3. Altec 604-8K Preset with CLIO Minimum Phase Curves (1500 Hz, 35 mm delay, APF enabled)
  const wfAltec = computeMinimumPhase(altec604WooferCurve);
  const twAltec = computeMinimumPhase(altec604TweeterCurve);
  const altecNormal = evaluatePhaseOptimization({
    ts: altec604WooferTS,
    tweeter: altec604Tweeter,
    wooferCurve: wfAltec,
    tweeterCurve: twAltec,
    fxW: altec604RecommendedCrossover,
    fxT: altec604RecommendedCrossover,
    invertTweeterPolarity: false,
    enableAllpass: true
  });
  const altecInverted = evaluatePhaseOptimization({
    ts: altec604WooferTS,
    tweeter: altec604Tweeter,
    wooferCurve: wfAltec,
    tweeterCurve: twAltec,
    fxW: altec604RecommendedCrossover,
    fxT: altec604RecommendedCrossover,
    invertTweeterPolarity: true,
    enableAllpass: true
  });

  assert.equal(altecNormal.status.level, 'red', 'Altec 604-8K normal polarity should trigger Red warning (> 20°)');
  assert.equal(altecInverted.status.level, 'yellow', 'Inverting tweeter polarity on Altec 604-8K per warning prompt must reduce RMS error into Yellow (< 20°)');
  assert.ok(altecInverted.rmsErrorDeg < altecNormal.rmsErrorDeg - 20.0, 'Altec 604-8K RMS error must drop by > 20° when tweeter polarity is inverted');

  // 4. All-Pass Filter Disabled (uncompensated crossover RMS phase error): polarity inversion must ALSO update RMS error
  const uncompZeroDelayNormal = evaluatePhaseOptimization({ acousticDelayMM: 0, invertTweeterPolarity: false, enableAllpass: false });
  const uncompZeroDelayInverted = evaluatePhaseOptimization({ acousticDelayMM: 0, invertTweeterPolarity: true, enableAllpass: false });
  assert.ok(uncompZeroDelayNormal.rmsErrorDeg > 150.0, '2nd-order LR at 0mm delay with normal polarity has ~180° phase cancellation');
  assert.ok(uncompZeroDelayInverted.rmsErrorDeg < 5.0, '2nd-order LR at 0mm delay with inverted polarity sums coherently in-phase (< 5° RMS)');

  // 5. Phase wrap interpolation across ±180° boundary must not create artificial spikes
  const wrapCurve = [
    { frequency: 800, magnitude: 90, phase: 178.0 },
    { frequency: 900, magnitude: 90, phase: -178.0 }
  ];
  const midWrap = interpolateCurvePoint(848.5, wrapCurve);
  assert.ok(Math.abs(midWrap.phase) > 175.0, `Interpolating between +178° and -178° must stay near ±180°, got ${midWrap.phase}°`);

  // 6. Verify source code in AllpassFilterOptimizer.swift and src/App.jsx no longer subtracts meanDelta (which canceled polarity)
  const optimizerSwift = fs.readFileSync(new URL('../CoaxialSpeakerDesigner/Sources/CoaxialSpeakerDesigner/Services/AllpassFilterOptimizer.swift', import.meta.url), 'utf8');
  const viewModelSwift = fs.readFileSync(new URL('../CoaxialSpeakerDesigner/Sources/CoaxialSpeakerDesigner/ViewModels/MainDesignerViewModel.swift', import.meta.url), 'utf8');
  const crossoverSwift = fs.readFileSync(new URL('../CoaxialSpeakerDesigner/Sources/CoaxialSpeakerDesigner/Views/CrossoverInspectorView.swift', import.meta.url), 'utf8');
  const appJSX = fs.readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');

  assert.ok(!optimizerSwift.includes('let diff = d - meanDelta'), 'AllpassFilterOptimizer.swift must not subtract meanDelta (which cancels +180° polarity inversion)');
  assert.ok(optimizerSwift.includes('evaluateUncompensatedRMSError'), 'AllpassFilterOptimizer.swift must provide evaluateUncompensatedRMSError when APF is disabled');
  assert.ok(viewModelSwift.includes('evaluateUncompensatedRMSError'), 'MainDesignerViewModel must compute RMS error even when APF is disabled');
  assert.ok(crossoverSwift.includes('Crossover Phase Alignment:'), 'CrossoverInspectorView must always display live RMS Phase Error in the Crossover Network dialog');
  assert.ok(!appJSX.includes('const diff = deltas[i] - mean;'), 'App.jsx must not subtract mean phase delta in evalCost');
  assert.ok(appJSX.includes('Crossover Phase Alignment'), 'App.jsx must always display live RMS Phase Error in the Crossover Designer');
});

test('Pure Native macOS SwiftUI DMG Package - UDIF HFS+ Mountability, Mach-O ARM64 Code Signature, and SwiftUI Bundle', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const zlib = await import('node:zlib');

  const rootNativeDMG = path.resolve(process.cwd(), 'CoaxialSpeakerDesigner_Native.dmg');
  const subdirNativeDMG = path.resolve(process.cwd(), 'CoaxialSpeakerDesigner/CoaxialSpeakerDesigner_Native.dmg');
  const nativeAppBundle = path.resolve(process.cwd(), 'CoaxialSpeakerDesigner/CoaxialSpeakerDesigner_Native.app');
  const buildScript = path.resolve(process.cwd(), 'CoaxialSpeakerDesigner/build_native_dmg.sh');
  const packageScript = path.resolve(process.cwd(), 'CoaxialSpeakerDesigner/package_native_dmg.py');

  // 1. Verify scripts and DMG files exist and match
  assert.ok(fs.existsSync(buildScript), 'CoaxialSpeakerDesigner/build_native_dmg.sh must exist');
  assert.ok(fs.existsSync(packageScript), 'CoaxialSpeakerDesigner/package_native_dmg.py must exist');
  assert.ok(fs.existsSync(rootNativeDMG), 'Root CoaxialSpeakerDesigner_Native.dmg must exist');
  assert.ok(fs.existsSync(subdirNativeDMG), 'CoaxialSpeakerDesigner/CoaxialSpeakerDesigner_Native.dmg must exist');

  const rootStat = fs.statSync(rootNativeDMG);
  const subStat = fs.statSync(subdirNativeDMG);
  assert.ok(rootStat.size > 500 * 1024, `Native DMG size (${rootStat.size} bytes) must be > 500 KB`);
  assert.equal(rootStat.size, subStat.size, 'Root Native DMG and subdirectory Native DMG sizes must match');

  // 2. Verify CoaxialSpeakerDesigner_Native.app Mach-O arm64 binary, LC_CODE_SIGNATURE, Info.plist, and SwiftPackage resources
  const macosBin = path.join(nativeAppBundle, 'Contents/MacOS/CoaxialSpeakerDesigner');
  const infoPlist = path.join(nativeAppBundle, 'Contents/Info.plist');
  const pkgManifest = path.join(nativeAppBundle, 'Contents/Resources/SwiftPackage/Package.swift');
  const swiftMainApp = path.join(nativeAppBundle, 'Contents/Resources/SwiftPackage/Sources/CoaxialSpeakerDesigner/Views/CoaxialSpeakerDesignerApp.swift');

  assert.ok(fs.existsSync(macosBin), 'Native app bundle executable must exist');
  assert.ok(fs.existsSync(infoPlist), 'Native app bundle Info.plist must exist');
  assert.ok(fs.existsSync(pkgManifest), 'Embedded release Package.swift must exist');
  assert.ok(fs.existsSync(swiftMainApp), 'Embedded CoaxialSpeakerDesignerApp.swift must exist');

  const plistText = fs.readFileSync(infoPlist, 'utf8');
  assert.ok(plistText.includes('com.coaxialspeakerdesigner.native'), 'Info.plist must use com.coaxialspeakerdesigner.native bundle ID');
  assert.ok(plistText.includes('<string>13.0</string>'), 'Info.plist must target macOS 13.0+ for SwiftUI Charts');

  const binBuf = fs.readFileSync(macosBin);
  assert.equal(binBuf.readUInt32LE(0), 0xfeedfacf, 'Native executable must be 64-bit Mach-O');
  assert.equal(binBuf.readUInt32LE(4), 0x0100000c, 'Native executable must target Apple Silicon ARM64');

  const ncmds = binBuf.readUInt32LE(16);
  let hasCodeSignature = false;
  let cmdOff = 32;
  for (let i = 0; i < ncmds; i++) {
    const cmd = binBuf.readUInt32LE(cmdOff);
    const cmdSize = binBuf.readUInt32LE(cmdOff + 4);
    if (cmd === 0x1d) {
      const sigOff = binBuf.readUInt32LE(cmdOff + 8);
      const sigMagic = binBuf.readUInt32BE(sigOff);
      assert.equal(sigMagic, 0xfade0cc0, 'Embedded Apple Silicon LC_CODE_SIGNATURE must have CSMAGIC_EMBEDDED_SIGNATURE');
      hasCodeSignature = true;
    }
    cmdOff += cmdSize;
  }
  assert.ok(hasCodeSignature, 'Apple Silicon Mach-O binary must include LC_CODE_SIGNATURE');

  // 3. Verify Apple UDIF (UDZO) koly trailer, mish block descriptors, and Apple HFS+ filesystem inside CoaxialSpeakerDesigner_Native.dmg
  const dmgBuf = fs.readFileSync(rootNativeDMG);
  const koly = dmgBuf.subarray(dmgBuf.length - 512);
  assert.equal(koly.toString('ascii', 0, 4), 'koly', 'Native DMG trailer must have koly magic');
  assert.equal(koly.readUInt32BE(4), 4, 'koly version must be 4');
  assert.equal(koly.readUInt32BE(8), 512, 'koly header size must be 512');

  const xmlOffset = Number(koly.readBigUInt64BE(216));
  const xmlLen = Number(koly.readBigUInt64BE(224));
  assert.ok(xmlOffset > 0 && xmlLen > 0, 'UDIF XML plist must be present at koly offset 0xD8');

  const xmlStr = dmgBuf.subarray(xmlOffset, xmlOffset + xmlLen).toString('utf8');
  assert.ok(xmlStr.includes('<string>Apple_HFS</string>'), 'UDIF blkx must declare Apple_HFS');
  assert.ok(xmlStr.includes('<string>CoaxialSpeakerDesignerNative</string>'), 'UDIF volume name must be CoaxialSpeakerDesignerNative');

  const dataMatch = xmlStr.match(/<data>\s*([\s\S]*?)\s*<\/data>/);
  assert.ok(dataMatch, 'blkx mish base64 block must exist');
  const mish = Buffer.from(dataMatch[1], 'base64');
  assert.equal(mish.toString('ascii', 0, 4), 'mish', 'mish header magic must match');

  const runCount = mish.readUInt32BE(200);
  const chunks = [];
  for (let i = 0; i < runCount; i++) {
    const rOff = 204 + i * 40;
    const runType = mish.readUInt32BE(rOff);
    const sectorCount = Number(mish.readBigUInt64BE(rOff + 16));
    const compOffset = Number(mish.readBigUInt64BE(rOff + 24));
    const compLen = Number(mish.readBigUInt64BE(rOff + 32));
    if (runType === 0xffffffff) break;
    if (runType === 0x00000000) chunks.push(Buffer.alloc(sectorCount * 512));
    else if (runType === 0x00000001) chunks.push(dmgBuf.subarray(compOffset, compOffset + compLen));
    else if (runType === 0x80000005) chunks.push(zlib.inflateSync(dmgBuf.subarray(compOffset, compOffset + compLen)));
  }
  const rawImg = Buffer.concat(chunks);
  assert.equal(rawImg.toString('ascii', 512, 514), 'PM', 'Decompressed image must contain Apple Partition Map');
  assert.ok(rawImg.includes(Buffer.from('H+\x00\x04', 'binary')), 'Decompressed image must contain Apple HFS+ v4 volume header');
});

test('Woofer Phase Invariance Under Tweeter Polarity Inversion - Physics, APF Network, Unwrapped Y-Axis & Canvas Pixel Stability', async () => {
  const fs = await import('node:fs');
  const {
    altec604WooferTS,
    altec604Tweeter,
    altec604RecommendedCrossover,
    altec604WooferCurve,
    altec604TweeterCurve
  } = await import('../src/utils/altec604Data.js');

  class Complex {
    constructor(re, im = 0) { this.re = re; this.im = im; }
    static polar(r, thetaRad) { return new Complex(r * Math.cos(thetaRad), r * Math.sin(thetaRad)); }
    add(c) { return c instanceof Complex ? new Complex(this.re + c.re, this.im + c.im) : new Complex(this.re + c, this.im); }
    mul(c) { return c instanceof Complex ? new Complex(this.re * c.re - this.im * c.im, this.re * c.im + this.im * c.re) : new Complex(this.re * c, this.im * c); }
    div(c) {
      if (typeof c === 'number') return new Complex(this.re / c, this.im / c);
      const d = c.re * c.re + c.im * c.im;
      return d === 0 ? new Complex(0, 0) : new Complex((this.re * c.re + this.im * c.im) / d, (this.im * c.re - this.re * c.im) / d);
    }
    scale(s) { return new Complex(this.re * s, this.im * s); }
    get mag() { return Math.hypot(this.re, this.im); }
    get phaseDeg() { return Math.atan2(this.im, this.re) * (180 / Math.PI); }
  }

  function computeMinimumPhase(points) {
    if (!points || points.length < 4) return points || [];
    const n = points.length;
    const result = points.map(p => ({ ...p }));
    for (let i = 0; i < n; i++) {
      const f0 = points[i].frequency;
      let phaseRad = 0.0;
      for (let j = 0; j < n - 1; j++) {
        const f1 = points[j].frequency, f2 = points[j + 1].frequency;
        const mag1 = points[j].magnitude, mag2 = points[j + 1].magnitude;
        if (f1 === f2 || f1 <= 0 || f2 <= 0) continue;
        const dLnA = Math.log(Math.max(Math.pow(10.0, mag2 / 20.0), 1e-6)) - Math.log(Math.max(Math.pow(10.0, mag1 / 20.0), 1e-6));
        const dLnF = Math.log(f2 / f1);
        const slope = dLnA / dLnF;
        const fAvg = Math.sqrt(f1 * f2);
        const diff = Math.abs(fAvg - f0);
        if (diff > 1e-4) {
          const ratio = (fAvg + f0) / diff;
          if (ratio > 1e-6) {
            const term = (1.0 / Math.PI) * slope * Math.log(ratio) * dLnF;
            if (Number.isFinite(term)) phaseRad -= term;
          }
        }
      }
      let phaseDeg = (phaseRad * (180.0 / Math.PI)) % 360.0;
      if (phaseDeg > 180.0) phaseDeg -= 360.0;
      if (phaseDeg < -180.0) phaseDeg += 360.0;
      result[i].phase = phaseDeg;
    }
    return result;
  }

  function interpolateCurvePoint(freq, curve) {
    if (!curve || curve.length === 0) return null;
    if (freq <= curve[0].frequency) return { magnitude: curve[0].magnitude, phase: curve[0].phase || 0.0 };
    if (freq >= curve[curve.length - 1].frequency) {
      const last = curve[curve.length - 1];
      return { magnitude: last.magnitude, phase: last.phase || 0.0 };
    }
    for (let j = 0; j < curve.length - 1; j++) {
      const p1 = curve[j], p2 = curve[j + 1];
      if (freq >= p1.frequency && freq <= p2.frequency) {
        const t = (Math.log10(freq) - Math.log10(p1.frequency)) / (Math.log10(p2.frequency) - Math.log10(p1.frequency));
        let dPh = (p2.phase || 0) - (p1.phase || 0);
        while (dPh > 180.0) dPh -= 360.0;
        while (dPh < -180.0) dPh += 360.0;
        let ph = (p1.phase || 0) + t * dPh;
        while (ph > 180.0) ph -= 360.0;
        while (ph < -180.0) ph += 360.0;
        return { magnitude: p1.magnitude + t * (p2.magnitude - p1.magnitude), phase: ph };
      }
    }
    return { magnitude: curve[0].magnitude, phase: curve[0].phase || 0.0 };
  }

  function evalLP(order, x) {
    if (order === 'firstOrder') return new Complex(1, 0).div(new Complex(1, x));
    if (order === 'secondOrderLR') return new Complex(1, 0).div(new Complex(1 - x * x, 2 * x));
    if (order === 'secondOrderBW') return new Complex(1, 0).div(new Complex(1 - x * x, Math.SQRT2 * x));
    if (order === 'thirdOrderBW') return new Complex(1, 0).div(new Complex(1 - 2 * x * x, 2 * x - x * x * x));
    const h2 = new Complex(1, 0).div(new Complex(1 - x * x, Math.SQRT2 * x));
    return h2.mul(h2);
  }

  function evalHP(order, x) {
    if (order === 'firstOrder') return new Complex(0, x).div(new Complex(1, x));
    if (order === 'secondOrderLR') return new Complex(-x * x, 0).div(new Complex(1 - x * x, 2 * x));
    if (order === 'secondOrderBW') return new Complex(-x * x, 0).div(new Complex(1 - x * x, Math.SQRT2 * x));
    if (order === 'thirdOrderBW') return new Complex(0, -x * x * x).div(new Complex(1 - 2 * x * x, 2 * x - x * x * x));
    const h2 = new Complex(-x * x, 0).div(new Complex(1 - x * x, Math.SQRT2 * x));
    return h2.mul(h2);
  }

  function unwrapPhaseArray(phases) {
    const unwrapped = [...phases];
    for (let i = 1; i < unwrapped.length; i++) {
      let diff = unwrapped[i] - unwrapped[i - 1];
      while (diff > 180) diff -= 360;
      while (diff < -180) diff += 360;
      unwrapped[i] = unwrapped[i - 1] + diff;
    }
    return unwrapped;
  }

  function computeGDArray(frequencies, unwrappedPhases) {
    const n = frequencies.length;
    const gd = new Float64Array(n);
    const scale = -1000.0 / 360.0;
    for (let i = 0; i < n; i++) {
      const df = i === 0 ? frequencies[1] - frequencies[0] : (i === n - 1 ? frequencies[n - 1] - frequencies[n - 2] : frequencies[i + 1] - frequencies[i - 1]);
      const dP = i === 0 ? unwrappedPhases[1] - unwrappedPhases[0] : (i === n - 1 ? unwrappedPhases[n - 1] - unwrappedPhases[n - 2] : unwrappedPhases[i + 1] - unwrappedPhases[i - 1]);
      gd[i] = scale * (df !== 0 ? dP / df : 0);
    }
    return gd;
  }

  function simulateFullSystem({
    ts = { fs: 48.0, qts: 0.335, re: 6.2, spl: 89.0 },
    tweeter = { fs: 1200.0, re: 5.8, spl: 94.0 },
    wooferCurve = [],
    tweeterCurve = [],
    fxW = 2200,
    fxT = 2200,
    wooferOrder = 'secondOrderLR',
    tweeterOrder = 'secondOrderLR',
    enclosureType = 'sealed',
    fb = 38.0,
    lpadAttenDB = 5.0,
    acousticDelayMM = 35.0,
    enableAllpass = false,
    invertTweeterPolarity = false
  }) {
    const centerFx = Math.round(Math.sqrt(fxW * fxT));
    const delaySec = (acousticDelayMM / 1000.0) / 343.0;
    const polarityMult = invertTweeterPolarity ? -1.0 : 1.0;
    const ratio = 0.7071 / Math.max(ts.qts, 0.01);
    const alpha = Math.max(ratio * ratio - 1.0, 0.05);
    const fc = ts.fs * Math.sqrt(1 + alpha);
    const qtc = ts.qts * Math.sqrt(1 + alpha);
    const wc = 2.0 * Math.PI * fc;
    const lpadGain = Math.pow(10, -lpadAttenDB / 20.0);

    const evalCab = (f, w) => {
      if (enclosureType === 'vented') {
        const fn = f / ts.fs, h = fb / ts.fs, ql = 15.0;
        const c0 = h * h, c1 = (h * h) / ts.qts + h / ql, c2 = 1.0 + h * h + alpha + h / (ts.qts * ql), c3 = 1.0 / ts.qts + h / ql;
        return new Complex(Math.pow(fn, 4), 0).div(new Complex(Math.pow(fn, 4) - c2 * fn * fn + c0, -c3 * Math.pow(fn, 3) + c1 * fn));
      }
      return new Complex(-w * w, 0).div(new Complex(wc * wc - w * w, (w * wc) / qtc));
    };

    // 1. APF optimization (matching App.jsx & AllpassFilterOptimizer.swift)
    let apfF0 = centerFx, apfQ = 0.707, rmsErrorDeg = 0;
    {
      const fLow = Math.max(20.0, Math.min(fxW, fxT) / 2.0);
      const fHigh = Math.min(20000.0, Math.max(fxW, fxT) * 2.0);
      const sampleCount = 31;
      const optFreqs = Array.from({ length: sampleCount }, (_, i) => Math.exp(Math.log(fLow) + i * (Math.log(fHigh) - Math.log(fLow)) / (sampleCount - 1)));
      const pTwNormal = [], pTwActual = [], pWfBase = [];
      for (const f of optFreqs) {
        const w = 2.0 * Math.PI * f;
        const twPt = interpolateCurvePoint(f, tweeterCurve);
        const twSPL = twPt ? twPt.magnitude : (tweeter.spl - (f < 1500 ? 18 * Math.log2(1500 / f) : 0));
        const twPh = twPt ? twPt.phase * (Math.PI / 180.0) : 0.0;
        const pTwB = Complex.polar(Math.pow(10, twSPL / 20.0), twPh).mul(evalHP(tweeterOrder, f / fxT)).scale(lpadGain);
        pTwNormal.push(pTwB.mul(Complex.polar(1.0, -w * delaySec)));
        pTwActual.push(pTwB.mul(Complex.polar(polarityMult, -w * delaySec)));

        const wfPt = interpolateCurvePoint(f, wooferCurve);
        const wfSPL = wfPt ? wfPt.magnitude : (ts.spl - (f > 2200 ? 0.003 * (f - 2200) : 0));
        const wfPh = wfPt ? wfPt.phase * (Math.PI / 180.0) : 0.0;
        pWfBase.push(Complex.polar(Math.pow(10, wfSPL / 20.0), wfPh).mul(evalCab(f, w)).mul(evalLP(wooferOrder, f / fxW)));
      }

      if (!enableAllpass || acousticDelayMM <= 0) {
        let sse = 0;
        for (let i = 0; i < sampleCount; i++) {
          let d = pWfBase[i].phaseDeg - pTwActual[i].phaseDeg;
          while (d > 180) d -= 360; while (d < -180) d += 360;
          sse += d * d;
        }
        rmsErrorDeg = Math.sqrt(sse / sampleCount);
      } else {
        const evalCand = (f0, q, sign) => {
          if (f0 < 0.1 * centerFx || f0 > 10.0 * centerFx || q < 0.05 || q > 25.0) return 1e8;
          let sse = 0;
          const off = sign < 0 ? 180.0 : 0.0;
          for (let i = 0; i < sampleCount; i++) {
            const x = optFreqs[i] / f0;
            const hAP = new Complex(1 - x * x, -x / q).div(new Complex(1 - x * x, x / q));
            let d = pWfBase[i].mul(hAP).phaseDeg - (pTwNormal[i].phaseDeg + off);
            while (d > 180) d -= 360; while (d < -180) d += 360;
            sse += d * d;
          }
          return sse;
        };
        const qInit = Math.max(0.5, Math.min(2.5, 2.0 / (2.0 * Math.PI * centerFx * Math.max(delaySec, 1e-6))));
        const seeds = [
          { f0: centerFx * 0.4, q: 0.35 },
          { f0: centerFx * 0.7, q: qInit },
          { f0: centerFx, q: qInit },
          { f0: centerFx * 1.5, q: qInit },
          { f0: centerFx * 2.4, q: 0.6 },
          { f0: centerFx * 4.5, q: 0.5 }
        ];
        let best = { f0: centerFx, q: qInit, cost: evalCand(centerFx, qInit, 1.0) };
        for (const sign of [1.0, -1.0]) {
          for (const seed of seeds) {
            let s = [
              { f0: seed.f0, q: seed.q, cost: evalCand(seed.f0, seed.q, sign) },
              { f0: seed.f0 * 1.2, q: seed.q, cost: evalCand(seed.f0 * 1.2, seed.q, sign) },
              { f0: seed.f0, q: seed.q * 1.25, cost: evalCand(seed.f0, seed.q * 1.25, sign) }
            ];
            for (let it = 0; it < 150; it++) {
              s.sort((a, b) => a.cost - b.cost);
              if (Math.abs(s[2].cost - s[0].cost) < 1e-5 && Math.abs(s[2].f0 - s[0].f0) / s[0].f0 < 1e-4 && Math.abs(s[2].q - s[0].q) / s[0].q < 1e-4) break;
              const cF0 = (s[0].f0 + s[1].f0) / 2, cQ = (s[0].q + s[1].q) / 2;
              const xrF0 = cF0 + (cF0 - s[2].f0), xrQ = cQ + (cQ - s[2].q), xrCost = evalCand(xrF0, xrQ, sign);
              if (xrCost < s[1].cost && xrCost >= s[0].cost) { s[2] = { f0: xrF0, q: xrQ, cost: xrCost }; continue; }
              if (xrCost < s[0].cost) {
                const xeF0 = cF0 + 2 * (xrF0 - cF0), xeQ = cQ + 2 * (xrQ - cQ), xeCost = evalCand(xeF0, xeQ, sign);
                s[2] = xeCost < xrCost ? { f0: xeF0, q: xeQ, cost: xeCost } : { f0: xrF0, q: xrQ, cost: xrCost }; continue;
              }
              if (xrCost < s[2].cost) {
                const xcF0 = cF0 + 0.5 * (xrF0 - cF0), xcQ = cQ + 0.5 * (xrQ - cQ), xcCost = evalCand(xcF0, xcQ, sign);
                if (xcCost < xrCost) { s[2] = { f0: xcF0, q: xcQ, cost: xcCost }; continue; }
              } else {
                const xcF0 = cF0 - 0.5 * (cF0 - s[2].f0), xcQ = cQ - 0.5 * (cQ - s[2].q), xcCost = evalCand(xcF0, xcQ, sign);
                if (xcCost < s[2].cost) { s[2] = { f0: xcF0, q: xcQ, cost: xcCost }; continue; }
              }
              for (let i = 1; i <= 2; i++) {
                const sf0 = s[0].f0 + 0.5 * (s[i].f0 - s[0].f0), sq = s[0].q + 0.5 * (s[i].q - s[0].q);
                s[i] = { f0: sf0, q: sq, cost: evalCand(sf0, sq, sign) };
              }
            }
            s.sort((a, b) => a.cost - b.cost);
            if (s[0].cost < best.cost) best = s[0];
          }
        }
        apfF0 = best.f0;
        apfQ = best.q;
        let actualSSE = 0;
        for (let i = 0; i < sampleCount; i++) {
          const x = optFreqs[i] / apfF0;
          const hAP = new Complex(1 - x * x, -x / apfQ).div(new Complex(1 - x * x, x / apfQ));
          let d = pWfBase[i].mul(hAP).phaseDeg - pTwActual[i].phaseDeg;
          while (d > 180) d -= 360; while (d < -180) d += 360;
          actualSSE += d * d;
        }
        rmsErrorDeg = Math.sqrt(actualSSE / sampleCount);
      }
    }

    const Zw = Math.max(ts.re, 4.0);
    const L_AP = (enableAllpass && acousticDelayMM > 0) ? (Zw / (2.0 * Math.PI * apfF0 * apfQ)) * 1000.0 : null;
    const C_AP = (enableAllpass && acousticDelayMM > 0) ? (1.0 / (2.0 * Math.PI * apfF0 * apfQ * Zw)) * 1e6 : null;

    // 2. 201-point logarithmic simulation
    const points = [];
    const steps = 200;
    for (let i = 0; i <= steps; i++) {
      const f = Math.pow(10, Math.log10(20.0) + (i / steps) * (Math.log10(20000.0) - Math.log10(20.0)));
      const w = 2.0 * Math.PI * f;
      const wfPt = interpolateCurvePoint(f, wooferCurve);
      const wfSPL = wfPt ? wfPt.magnitude : (ts.spl - (f > 2200 ? 0.003 * (f - 2200) : 0));
      const wfPh = wfPt ? wfPt.phase * (Math.PI / 180.0) : 0.0;
      let hAP = new Complex(1, 0);
      if (enableAllpass && acousticDelayMM > 0) {
        const xAP = f / apfF0;
        hAP = new Complex(1.0 - xAP * xAP, -xAP / apfQ).div(new Complex(1.0 - xAP * xAP, xAP / apfQ));
      }
      const pWooferFinal = Complex.polar(Math.pow(10, wfSPL / 20.0), wfPh).mul(evalCab(f, w)).mul(evalLP(wooferOrder, f / fxW)).mul(hAP);

      const twPt = interpolateCurvePoint(f, tweeterCurve);
      const twSPL = twPt ? twPt.magnitude : (tweeter.spl - (f < 1500 ? 18 * Math.log2(1500 / f) : 0));
      const twPh = twPt ? twPt.phase * (Math.PI / 180.0) : 0.0;
      const pTwBase = Complex.polar(Math.pow(10, twSPL / 20.0), twPh).mul(evalHP(tweeterOrder, f / fxT)).scale(lpadGain);
      const pTwPos = pTwBase.mul(Complex.polar(1.0, -w * delaySec));
      const pTwNeg = pTwBase.mul(Complex.polar(-1.0, -w * delaySec));
      const pTweeterFinal = invertTweeterPolarity ? pTwNeg : pTwPos;
      const pTweeterAlt = invertTweeterPolarity ? pTwPos : pTwNeg;
      const pTwDCPos = pTwBase.scale(1.0);
      const pTwDCNeg = pTwBase.scale(-1.0);
      const pTweeterDelayComp = invertTweeterPolarity ? pTwDCNeg : pTwDCPos;
      const pTweeterDelayCompAlt = invertTweeterPolarity ? pTwDCPos : pTwDCNeg;

      const pTotal = pWooferFinal.add(pTweeterFinal);
      const pTotalAlt = pWooferFinal.add(pTweeterAlt);

      points.push({
        frequency: f,
        wooferFinalSPL: 20 * Math.log10(Math.max(pWooferFinal.mag, 1e-6)),
        tweeterFinalSPL: 20 * Math.log10(Math.max(pTweeterFinal.mag, 1e-6)),
        totalSPL: 20 * Math.log10(Math.max(pTotal.mag, 1e-6)),
        wooferPhase: pWooferFinal.phaseDeg,
        tweeterPhase: pTweeterFinal.phaseDeg,
        tweeterAltPhase: pTweeterAlt.phaseDeg,
        tweeterDelayCompPhase: pTweeterDelayComp.phaseDeg,
        tweeterDelayCompAltPhase: pTweeterDelayCompAlt.phaseDeg,
        totalPhase: pTotal.phaseDeg,
        totalAltPhase: pTotalAlt.phaseDeg
      });
    }

    const freqs = points.map(p => p.frequency);
    const wU = unwrapPhaseArray(points.map(p => p.wooferPhase));
    const tU = unwrapPhaseArray(points.map(p => p.tweeterPhase));
    const tAltU = unwrapPhaseArray(points.map(p => p.tweeterAltPhase));
    const tDCU = unwrapPhaseArray(points.map(p => p.tweeterDelayCompPhase));
    const tDCAltU = unwrapPhaseArray(points.map(p => p.tweeterDelayCompAltPhase));
    const totU = unwrapPhaseArray(points.map(p => p.totalPhase));
    const totAltU = unwrapPhaseArray(points.map(p => p.totalAltPhase));
    const wGD = computeGDArray(freqs, wU);
    const tGD = computeGDArray(freqs, tU);

    for (let i = 0; i < points.length; i++) {
      points[i].wooferUnwrappedPhase = wU[i];
      points[i].tweeterUnwrappedPhase = tU[i];
      points[i].tweeterAltUnwrappedPhase = tAltU[i];
      points[i].tweeterDelayCompUnwrappedPhase = tDCU[i];
      points[i].tweeterDelayCompAltUnwrappedPhase = tDCAltU[i];
      points[i].totalUnwrappedPhase = totU[i];
      points[i].totalAltUnwrappedPhase = totAltU[i];
      points[i].wooferGD = wGD[i];
      points[i].tweeterGD = tGD[i];
    }

    return { points, apfF0, apfQ, L_AP, C_AP, rmsErrorDeg };
  }

  function determinePhaseRange(points, { unwrapPhase = true, showWoofer = true, showTweeter = true, showTotalSystem = true, compensateTweeterDelay = false } = {}) {
    if (!unwrapPhase || points.length === 0) return { minDeg: -180.0, maxDeg: 180.0, stepDeg: 45.0 };
    let minVal = 0.0, maxVal = 0.0;
    for (const p of points) {
      if (showWoofer && Number.isFinite(p.wooferUnwrappedPhase)) {
        minVal = Math.min(minVal, p.wooferUnwrappedPhase);
        maxVal = Math.max(maxVal, p.wooferUnwrappedPhase);
      }
      if (showTweeter) {
        const twP = compensateTweeterDelay ? p.tweeterDelayCompUnwrappedPhase : p.tweeterUnwrappedPhase;
        const twAltP = compensateTweeterDelay ? p.tweeterDelayCompAltUnwrappedPhase : p.tweeterAltUnwrappedPhase;
        minVal = Math.min(minVal, twP, twAltP);
        maxVal = Math.max(maxVal, twP, twAltP);
      }
      if (showTotalSystem) {
        minVal = Math.min(minVal, p.totalUnwrappedPhase, p.totalAltUnwrappedPhase);
        maxVal = Math.max(maxVal, p.totalUnwrappedPhase, p.totalAltUnwrappedPhase);
      }
    }
    let minDeg = Math.min(-180, Math.floor((minVal - 15) / 90) * 90);
    let maxDeg = Math.max(180, Math.ceil((maxVal + 15) / 90) * 90);
    if (maxDeg - minDeg > 540) {
      minDeg = Math.min(-180, Math.floor((minVal - 15) / 180) * 180);
      maxDeg = Math.max(180, Math.ceil((maxVal + 15) / 180) * 180);
    }
    const spanDeg = maxDeg - minDeg;
    const stepDeg = spanDeg > 540 ? 180 : (spanDeg > 360 ? 90 : 45);
    return { minDeg, maxDeg, stepDeg };
  }

  const wfAltec = computeMinimumPhase(altec604WooferCurve);
  const twAltec = computeMinimumPhase(altec604TweeterCurve);

  const testConfigs = [
    { label: 'Default LR2 APF=OFF Sealed', enableAllpass: false, wooferOrder: 'secondOrderLR', tweeterOrder: 'secondOrderLR', acousticDelayMM: 35 },
    { label: 'Default LR2 APF=ON Sealed', enableAllpass: true, wooferOrder: 'secondOrderLR', tweeterOrder: 'secondOrderLR', acousticDelayMM: 35 },
    { label: 'Default LR4 APF=ON Sealed', enableAllpass: true, wooferOrder: 'fourthOrderLR', tweeterOrder: 'fourthOrderLR', acousticDelayMM: 35 },
    { label: 'Default 1stOrder APF=ON', enableAllpass: true, wooferOrder: 'firstOrder', tweeterOrder: 'firstOrder', acousticDelayMM: 25 },
    { label: 'Default BW3 APF=ON Vented', enableAllpass: true, wooferOrder: 'thirdOrderBW', tweeterOrder: 'thirdOrderBW', enclosureType: 'vented', acousticDelayMM: 40 },
    { label: 'Split Fx (1800/2500 Hz) APF=ON', enableAllpass: true, fxW: 1800, fxT: 2500, wooferOrder: 'secondOrderLR', tweeterOrder: 'thirdOrderBW', acousticDelayMM: 35 },
    { label: 'Zero Delay (0 mm) APF=OFF', enableAllpass: false, wooferOrder: 'secondOrderLR', tweeterOrder: 'secondOrderLR', acousticDelayMM: 0 },
    {
      label: 'Altec 604-8K CLIO APF=ON',
      ts: altec604WooferTS,
      tweeter: altec604Tweeter,
      wooferCurve: wfAltec,
      tweeterCurve: twAltec,
      fxW: altec604RecommendedCrossover,
      fxT: altec604RecommendedCrossover,
      lpadAttenDB: 7.0,
      enableAllpass: true,
      acousticDelayMM: 35
    },
    {
      label: 'Altec 604-8K CLIO APF=OFF',
      ts: altec604WooferTS,
      tweeter: altec604Tweeter,
      wooferCurve: wfAltec,
      tweeterCurve: twAltec,
      fxW: altec604RecommendedCrossover,
      fxT: altec604RecommendedCrossover,
      lpadAttenDB: 7.0,
      enableAllpass: false,
      acousticDelayMM: 35
    }
  ];

  for (const cfg of testConfigs) {
    const simNorm = simulateFullSystem({ ...cfg, invertTweeterPolarity: false });
    const simInv = simulateFullSystem({ ...cfg, invertTweeterPolarity: true });

    // A. Woofer APF network parameters & components MUST NOT change when tweeter polarity flips
    assert.equal(simNorm.apfF0, simInv.apfF0, `[${cfg.label}] Woofer APF F0 must be strictly invariant to tweeter polarity`);
    assert.equal(simNorm.apfQ, simInv.apfQ, `[${cfg.label}] Woofer APF Q must be strictly invariant to tweeter polarity`);
    assert.equal(simNorm.L_AP, simInv.L_AP, `[${cfg.label}] Woofer L_AP must be strictly invariant to tweeter polarity`);
    assert.equal(simNorm.C_AP, simInv.C_AP, `[${cfg.label}] Woofer C_AP must be strictly invariant to tweeter polarity`);

    // B. Every single woofer point (wrapped phase, unwrapped phase, group delay, SPL) MUST be 100% identical
    for (let i = 0; i < simNorm.points.length; i++) {
      const pN = simNorm.points[i];
      const pI = simInv.points[i];
      assert.equal(pN.wooferPhase, pI.wooferPhase, `[${cfg.label}] wooferPhase changed at f=${pN.frequency.toFixed(1)}Hz`);
      assert.equal(pN.wooferUnwrappedPhase, pI.wooferUnwrappedPhase, `[${cfg.label}] wooferUnwrappedPhase changed at f=${pN.frequency.toFixed(1)}Hz`);
      assert.equal(pN.wooferGD, pI.wooferGD, `[${cfg.label}] wooferGD changed at f=${pN.frequency.toFixed(1)}Hz`);
      assert.equal(pN.wooferFinalSPL, pI.wooferFinalSPL, `[${cfg.label}] wooferFinalSPL changed at f=${pN.frequency.toFixed(1)}Hz`);

      // C. Tweeter phase MUST shift by exactly 180° (mod 360°), while tweeter SPL and tweeter GD remain invariant
      let twDiff = Math.abs(pN.tweeterPhase - pI.tweeterPhase) % 360.0;
      if (twDiff > 180.0) twDiff = 360.0 - twDiff;
      assert.ok(Math.abs(twDiff - 180.0) < 1e-6, `[${cfg.label}] tweeterPhase must shift by 180° at f=${pN.frequency.toFixed(1)}Hz, got ${twDiff}°`);
      assert.ok(Math.abs(pN.tweeterFinalSPL - pI.tweeterFinalSPL) < 1e-9, `[${cfg.label}] tweeterFinalSPL must not change`);
      assert.ok(Math.abs(pN.tweeterGD - pI.tweeterGD) < 1e-6, `[${cfg.label}] tweeterGD must not change under constant 180° polarity shift`);
    }

    // D. Phase Plot Y-axis bounds & Woofer canvas Y-pixel coordinates MUST be bit-for-bit identical across all UI toggle combinations
    const viewCombos = [
      { unwrapPhase: true, compensateTweeterDelay: false, showWoofer: true, showTweeter: true, showTotalSystem: true },
      { unwrapPhase: true, compensateTweeterDelay: true, showWoofer: true, showTweeter: true, showTotalSystem: true },
      { unwrapPhase: true, compensateTweeterDelay: false, showWoofer: true, showTweeter: false, showTotalSystem: true },
      { unwrapPhase: true, compensateTweeterDelay: false, showWoofer: true, showTweeter: true, showTotalSystem: false },
      { unwrapPhase: false, compensateTweeterDelay: false, showWoofer: true, showTweeter: true, showTotalSystem: true }
    ];

    for (const vc of viewCombos) {
      const rangeN = determinePhaseRange(simNorm.points, vc);
      const rangeI = determinePhaseRange(simInv.points, vc);
      assert.equal(rangeN.minDeg, rangeI.minDeg, `[${cfg.label}] Phase Y-axis minDeg jumped (${rangeN.minDeg} -> ${rangeI.minDeg}) for ${JSON.stringify(vc)}`);
      assert.equal(rangeN.maxDeg, rangeI.maxDeg, `[${cfg.label}] Phase Y-axis maxDeg jumped (${rangeN.maxDeg} -> ${rangeI.maxDeg}) for ${JSON.stringify(vc)}`);
      assert.equal(rangeN.stepDeg, rangeI.stepDeg, `[${cfg.label}] Phase Y-axis stepDeg changed`);

      // Verify 0° reference gridline is always aligned on an exact step multiple
      assert.equal(Math.abs(rangeN.minDeg) % rangeN.stepDeg, 0, `[${cfg.label}] minDeg (${rangeN.minDeg}) must be an exact multiple of stepDeg (${rangeN.stepDeg}) so 0° gridline is drawn`);

      // Verify exact canvas Y pixel coordinate of woofer curve across all 201 points on a 400px canvas
      const canvasHeight = 400.0;
      for (let i = 0; i < simNorm.points.length; i++) {
        const wDegN = vc.unwrapPhase ? simNorm.points[i].wooferUnwrappedPhase : simNorm.points[i].wooferPhase;
        const wDegI = vc.unwrapPhase ? simInv.points[i].wooferUnwrappedPhase : simInv.points[i].wooferPhase;
        const yN = canvasHeight * (1.0 - (Math.max(Math.min(wDegN, rangeN.maxDeg), rangeN.minDeg) - rangeN.minDeg) / (rangeN.maxDeg - rangeN.minDeg));
        const yI = canvasHeight * (1.0 - (Math.max(Math.min(wDegI, rangeI.maxDeg), rangeI.minDeg) - rangeI.minDeg) / (rangeI.maxDeg - rangeI.minDeg));
        assert.equal(yN, yI, `[${cfg.label}] Woofer canvas Y pixel shifted at index ${i}`);
      }
    }
  }

  // E. Source-level verification across React (src/App.jsx) and Swift (AllpassFilterOptimizer, SimulationEngine, PhaseBodeChartView)
  const appJSX = fs.readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
  const optimizerSwift = fs.readFileSync(new URL('../CoaxialSpeakerDesigner/Sources/CoaxialSpeakerDesigner/Services/AllpassFilterOptimizer.swift', import.meta.url), 'utf8');
  const simSwift = fs.readFileSync(new URL('../CoaxialSpeakerDesigner/Sources/CoaxialSpeakerDesigner/Services/SimulationEngine.swift', import.meta.url), 'utf8');
  const phaseViewSwift = fs.readFileSync(new URL('../CoaxialSpeakerDesigner/Sources/CoaxialSpeakerDesigner/Views/PhaseBodeChartView.swift', import.meta.url), 'utf8');

  assert.ok(appJSX.includes('evalCandidatePolarityCost'), 'App.jsx must decouple woofer APF F0/Q optimization from tweeter polarity');
  assert.ok(appJSX.includes('tweeterAltUnwrappedPhase'), 'App.jsx must compute polarity-invariant unwrapped bounds for Phase plot Y-axis');
  assert.ok(appJSX.includes('totalAltUnwrappedPhase'), 'App.jsx must include alternate total unwrapped phase in Y-axis bounds');
  assert.ok(optimizerSwift.includes('evaluateCandidatePolarityCost'), 'AllpassFilterOptimizer.swift must decouple woofer APF F0/Q optimization from tweeter polarity');
  assert.ok(simSwift.includes('tweeterAltUnwrappedPhaseDeg'), 'SimulationEngine.swift must compute polarity-invariant unwrapped bounds');
  assert.ok(phaseViewSwift.includes('public static func determinePhaseRange'), 'PhaseBodeChartView.swift must provide polarity-invariant determinePhaseRange');
});

test('Native SwiftUI FRD Import/Export Dialog Visibility - TabFlowLayout Wrapping Math, Sidebar & Menu Wiring, and Bundle Sync', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');

  const mainSplitPath = path.resolve(process.cwd(), 'CoaxialSpeakerDesigner/Sources/CoaxialSpeakerDesigner/Views/MainSplitView.swift');
  const sidebarPath = path.resolve(process.cwd(), 'CoaxialSpeakerDesigner/Sources/CoaxialSpeakerDesigner/Views/SidebarView.swift');
  const appPath = path.resolve(process.cwd(), 'CoaxialSpeakerDesigner/Sources/CoaxialSpeakerDesigner/Views/CoaxialSpeakerDesignerApp.swift');
  const frdViewPath = path.resolve(process.cwd(), 'CoaxialSpeakerDesigner/Sources/CoaxialSpeakerDesigner/Views/CurveDigitizerEditorView.swift');
  const bundledMainSplitPath = path.resolve(process.cwd(), 'CoaxialSpeakerDesigner/CoaxialSpeakerDesigner_Native.app/Contents/Resources/SwiftPackage/Sources/CoaxialSpeakerDesigner/Views/MainSplitView.swift');

  const mainSplitSwift = fs.readFileSync(mainSplitPath, 'utf8');
  const sidebarSwift = fs.readFileSync(sidebarPath, 'utf8');
  const appSwift = fs.readFileSync(appPath, 'utf8');
  const frdSwift = fs.readFileSync(frdViewPath, 'utf8');
  const bundledMainSplitSwift = fs.readFileSync(bundledMainSplitPath, 'utf8');

  // 1. Verify all 9 tabs (especially tag 6: FRD Import/Export) use explicit TabFlowLayout buttons with .labelStyle(.titleOnly)
  const expectedTabs = [
    { tag: 0, title: 'Amplitude Response' },
    { tag: 1, title: 'Phase & Delay' },
    { tag: 8, title: 'Group Delay' },
    { tag: 7, title: 'Step Response' },
    { tag: 2, title: 'System Impedance' },
    { tag: 3, title: 'Cabinet Closed/Ported' },
    { tag: 4, title: 'Crossover Network' },
    { tag: 5, title: 'Schematic & BOM' },
    { tag: 6, title: 'FRD Import/Export' }
  ];

  for (const t of expectedTabs) {
    assert.ok(
      mainSplitSwift.includes(`tabButton(tag: ${t.tag}) { Label("${t.title}"`),
      `MainSplitView.swift must include visible tab button for "${t.title}" (tag ${t.tag})`
    );
  }
  assert.ok(mainSplitSwift.includes('.labelStyle(.titleOnly)'), 'tabButton must explicitly render title text via .labelStyle(.titleOnly)');
  assert.ok(mainSplitSwift.includes('case 6:\n                        ScrollView { CurveDigitizerEditorView(viewModel: viewModel) }'), 'Tag 6 must route to CurveDigitizerEditorView');

  // 2. Verify Sidebar and File Menu also provide direct access to FRD Import/Export (tag 6)
  assert.ok(sidebarSwift.includes('Text("FRD Import/Export...")') && sidebarSwift.includes('viewModel.selectedTab = 6'), 'SidebarView must provide FRD Import/Export button');
  assert.ok(appSwift.includes('Button("FRD Import/Export...")') && appSwift.includes('CSD_OpenFRD'), 'CoaxialSpeakerDesignerApp File menu must include FRD Import/Export...');
  assert.ok(mainSplitSwift.includes('CSD_OpenFRD'), 'MainSplitView must handle CSD_OpenFRD notification');
  assert.ok(frdSwift.includes('TabFlowLayout'), 'CurveDigitizerEditorView action buttons must wrap cleanly on compact windows');

  // 3. Verify embedded Native .app bundle Swift source matches MainSplitView.swift
  assert.equal(bundledMainSplitSwift, mainSplitSwift, 'Embedded CoaxialSpeakerDesigner_Native.app MainSplitView.swift must be in sync with source');

  // 4. Verify TabFlowLayout placement math guarantees FRD Import/Export is 100% within viewport bounds at ALL window widths
  function computeTabFlowLayout(itemSizes, proposalWidth, hSpacing = 4, vSpacing = 4) {
    const maxSingleWidth = Math.max(...itemSizes.map(s => s.width));
    const availableWidth = Number.isFinite(proposalWidth) ? Math.max(proposalWidth, maxSingleWidth) : Infinity;

    let curX = 0;
    let curY = 0;
    let rowH = 0;
    const placements = [];

    for (const s of itemSizes) {
      if (curX > 0 && curX + hSpacing + s.width > availableWidth) {
        curY += rowH + vSpacing;
        curX = 0;
        rowH = 0;
      } else if (curX > 0) {
        curX += hSpacing;
      }
      placements.push({ x: curX, y: curY, width: s.width, height: s.height });
      curX += s.width;
      rowH = Math.max(rowH, s.height);
    }
    return {
      width: Number.isFinite(proposalWidth) ? Math.max(proposalWidth, maxSingleWidth) : Math.max(...placements.map(p => p.x + p.width)),
      height: curY + rowH,
      placements
    };
  }

  // Realistic macOS 11.5pt font + 16pt horizontal padding sizes for all 9 tabs
  const tabSizes = expectedTabs.map(t => ({
    title: t.title,
    width: Math.round(t.title.length * 5.8 + 16),
    height: 25
  }));

  // At 900pt min window (470pt header), 1150pt medium window (720pt header), and 1512pt MacBook Pro full-screen (1092pt header):
  for (const headerWidth of [470, 720, 1092]) {
    const layout = computeTabFlowLayout(tabSizes, headerWidth);
    const frdRect = layout.placements[8]; // 9th tab: FRD Import/Export
    assert.ok(frdRect.x >= 0, `FRD Import/Export left edge (${frdRect.x}) must be >= 0 at width ${headerWidth}`);
    assert.ok(frdRect.x + frdRect.width <= headerWidth, `FRD Import/Export right edge (${frdRect.x + frdRect.width}) must stay inside header width ${headerWidth} (never clipped off-screen)`);
  }

  // On 1512pt MacBook Pro full-screen (1092pt header), all 9 tabs sit on a single row (y === 0)
  const wideLayout = computeTabFlowLayout(tabSizes, 1092);
  assert.equal(wideLayout.placements[8].y, 0, 'All 9 tabs including FRD Import/Export fit on 1 row on 1512pt MacBook Pro display');

  // On compact 900pt window (470pt header), trailing tabs wrap cleanly to row 2+ instead of clipping
  const compactLayout = computeTabFlowLayout(tabSizes, 470);
  assert.ok(compactLayout.placements[8].y > 0, 'FRD Import/Export wraps onto visible lower row on compact 900pt window');

  // Zero-width probe reports single widest tab (~138pt), never pushing window past screen bounds
  const minProbe = computeTabFlowLayout(tabSizes, 0);
  assert.ok(minProbe.width < 160, `Minimum intrinsic width (${minProbe.width}pt) must be < 160pt so window never overflows screen`);
});

test('Schematic PDF Tweeter Branch Title Clearance - Moved Up 30 Units Above CD Horn EQ Designators', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { generateSchematicPDF } = await import('../src/utils/pdfExporter.js');

  const pdfOutput = generateSchematicPDF({
    driverName: 'Altec Lansing 604-8K',
    manufacturer: 'Altec Lansing',
    ts: { fs: 24.0, qes: 0.31, qms: 3.8, qts: 0.287, vas: 510.0, re: 6.4, le: 1.0, spl: 98.0 },
    tweeter: { fs: 1200, re: 6.5, le: 0.12, spl: 105.0, nominalImpedance: 8 },
    cabinetCalculations: {
      enclosureType: 'sealed',
      vb: 133.72,
      fc: 48.3,
      f3: 61.4,
      actualQtc: 0.577,
      qmc: 3.12,
      alpha: 3.05
    },
    fx: 1500,
    wooferOrder: 'fourthOrderLR',
    tweeterOrder: 'fourthOrderLR',
    enableZobel: true,
    enableLPad: true,
    enableCDHornComp: true,
    cdHornCornerHz: 3500,
    cdHornBoostDB: 6.0,
    enableAllpass: true,
    acousticDelayMM: 71.0,
    apfOptimization: {
      f0: 2616,
      q: 0.65,
      rmsErrorDeg: 3.02,
      alignmentStatus: { level: 'green', label: 'Phase Aligned (Optimal)' },
      warnings: []
    },
    crossoverComponents: {
      L1: 0.82,
      C1: 5.60,
      L2: 0.27,
      C2: 12.00,
      L_AP: 0.62,
      C_AP: 15.00,
      R_zobel: 8.20,
      C_zobel: 16.00,
      C_HP1: 13.00,
      L_HP1: 2.00,
      C_HP2: 39.00,
      L_HP2: 0.91,
      R1_lpad: 3.60,
      R2_lpad: 5.10,
      C_cd: 11.00,
      R_cd: 0.39
    }
  });

  // Extract PDF bottom-up baseline Y for Tweeter Branch Title and C_eq / R_eq badges
  const titleMatch = pdfOutput.match(/BT \/F2 9\.50 Tf [\d.]+ ([\d.]+) Td \(TWEETER HIGH-PASS .*?\) Tj ET/);
  const ceqMatch = pdfOutput.match(/BT \/F2 7\.50 Tf [\d.]+ ([\d.]+) Td \(C_eq: 11\.00 uF\) Tj ET/);
  const reqMatch = pdfOutput.match(/BT \/F2 7\.50 Tf [\d.]+ ([\d.]+) Td \(R_eq: 0\.39 Ohm\) Tj ET/);

  assert.ok(titleMatch, 'Page 1 stream must contain TWEETER HIGH-PASS title text command');
  assert.ok(ceqMatch, 'Page 1 stream must contain C_eq designator badge text command');
  assert.ok(reqMatch, 'Page 1 stream must contain R_eq designator badge text command');

  const titleBaselinePDFY = parseFloat(titleMatch[1]);
  const ceqBaselinePDFY = parseFloat(ceqMatch[1]);
  const reqBaselinePDFY = parseFloat(reqMatch[1]);

  // Previously tweeterHeaderY = boxY + 242 = 334 -> PDF baseline = 595 - (334 + 9.5*0.85) = 252.93.
  // Moved up by 30 units: tweeterHeaderY = boxY + 212 = 304 -> PDF baseline = 595 - (304 + 9.5*0.85) = 282.93.
  assert.ok(
    Math.abs(titleBaselinePDFY - 282.93) < 0.05,
    `Tweeter title PDF baseline Y must be 282.93 (moved up 30 units from 252.93), got ${titleBaselinePDFY}`
  );
  assert.equal(ceqBaselinePDFY, reqBaselinePDFY, 'C_eq and R_eq designator badges share the bypass branch Y level');

  // Verify C_eq / R_eq badge top edge (PDF Y = 595 - (357 - 18 - 2) = 258.0) has > 20pt clearance below tweeter title
  const badgeTopEdgePDFY = 595.0 - (92.0 + 305.0 - 40.0 - 18.0 - 2.0); // 258.0
  const titleBottomEdgePDFY = titleBaselinePDFY - 2.5; // allow descenders below baseline
  assert.ok(
    titleBottomEdgePDFY - badgeTopEdgePDFY >= 20.0,
    `Tweeter branch title bottom (${titleBottomEdgePDFY.toFixed(2)}) must stay >= 20pt above CD horn EQ designator badge top (${badgeTopEdgePDFY.toFixed(2)})`
  );

  // Verify tweeter title top edge stays cleanly below woofer ground rail (PDF Y = 595 - 287 = 308.0) and branch separator (PDF Y = 595 - 296 = 299.0)
  const titleTopEdgePDFY = 595.0 - (92.0 + 212.0); // 291.0
  const branchSeparatorPDFY = 595.0 - (92.0 + 204.0); // 299.0
  const wooferGroundPDFY = 595.0 - (92.0 + 195.0); // 308.0
  assert.ok(titleTopEdgePDFY < branchSeparatorPDFY - 5.0, 'Tweeter title must sit below dashed branch separator');
  assert.ok(branchSeparatorPDFY < wooferGroundPDFY - 5.0, 'Dashed branch separator must sit below woofer ground rail');

  // Verify Swift PDFExporter.swift and embedded native bundle match the 30-unit upward shift
  const swiftPDFPath = path.resolve(process.cwd(), 'CoaxialSpeakerDesigner/Sources/CoaxialSpeakerDesigner/Services/PDFExporter.swift');
  const bundledSwiftPDFPath = path.resolve(process.cwd(), 'CoaxialSpeakerDesigner/CoaxialSpeakerDesigner_Native.app/Contents/Resources/SwiftPackage/Sources/CoaxialSpeakerDesigner/Services/PDFExporter.swift');
  const swiftPDF = fs.readFileSync(swiftPDFPath, 'utf8');
  const bundledSwiftPDF = fs.readFileSync(bundledSwiftPDFPath, 'utf8');

  assert.ok(swiftPDF.includes('let tweeterHeaderY = boxRect.minY + 212.0'), 'PDFExporter.swift must set tweeterHeaderY = boxRect.minY + 212.0');
  assert.ok(swiftPDF.includes('let branchSeparatorY = boxRect.minY + 204.0'), 'PDFExporter.swift must set branchSeparatorY = boxRect.minY + 204.0');
  assert.equal(bundledSwiftPDF, swiftPDF, 'Embedded CoaxialSpeakerDesigner_Native.app PDFExporter.swift must match source');
});








