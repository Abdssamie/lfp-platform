import type {
  BatchSummaryResponse,
  CellEvaluation,
  ScreeningScatterResponse,
  SPCSummaryResponse,
  NovonixDatasetResponse,
  NewareDatasetResponse,
  LfpDatasetResponse,
  ScreeningScatterPoint,
  SPCPositionPoint,
  SPCMetricSummary,
} from "@/types/api";

export const MOCK_CELLS: CellEvaluation[] = Array.from({ length: 24 }, (_, i) => {
  const ch = i + 1;
  const isMicroShort = ch === 14;
  const isHighDcir = ch === 20;
  const isMarginal = ch === 7;

  let grade: CellEvaluation["grade"] = "Grade A";
  const failure_reasons: string[] = [];
  let kValue = 0.075 + (i % 5) * 0.008;
  let dcir = 1.15 + (i % 6) * 0.04;
  let cap = 49.85 + (i % 4) * 0.12;

  if (isMicroShort) {
    grade = "Scrap";
    kValue = 0.285;
    failure_reasons.push("Excessive voltage relaxation drop (K-value > 0.20 mV/day: Micro-short risk)");
  } else if (isHighDcir) {
    grade = "Scrap";
    dcir = 2.45;
    failure_reasons.push("Internal resistance exceeds limit (DCIR > 2.0 mΩ)");
  } else if (isMarginal) {
    grade = "Grade B";
    cap = 48.75;
    failure_reasons.push("Sub-nominal capacity (48.75 Ah < 49.00 Ah Grade A limit)");
  }

  return {
    cell_id: `LFP-50AH-202610-${String(ch).padStart(3, "0")}`,
    channel_id: ch,
    batch_id: "BATCH_202610A",
    nominal_capacity_ah: 50.0,
    actual_capacity_ah: parseFloat(cap.toFixed(4)),
    capacity_retention_pct: parseFloat(((cap / 50.0) * 100).toFixed(2)),
    coulombic_efficiency_pct: isMicroShort ? 97.4 : 99.82,
    dcir_mohm: parseFloat(dcir.toFixed(2)),
    k_value_mv_day: parseFloat(kValue.toFixed(4)),
    primary_peak_v: 3.398,
    primary_peak_height: 48.2,
    grade,
    failure_reasons,
  };
});

const SPC_METRIC: SPCMetricSummary = {
  metric_name: "Actual Capacity (Ah)",
  mean: 49.88,
  std_dev: 0.22,
  usl: 51.5,
  lsl: 48.5,
  ucl: 50.54,
  lcl: 49.22,
  cp: 1.52,
  cpk: 1.42,
  pp: 1.48,
  ppk: 1.38,
  is_capable: true,
};

export const MOCK_BATCH: BatchSummaryResponse = {
  batch_id: "BATCH_202610A",
  total_cells: 24,
  grade_a_count: 21,
  grade_b_count: 1,
  scrap_count: 2,
  yield_pct: 87.5,
  spc_capacity: SPC_METRIC,
  micro_short_alert: {
    has_hazard: true,
    quarantined_channels: [14],
    alert_message: "High relaxation drop detected on channel 14 (K-value = 0.2850 mV/day). Channel quarantined.",
  },
  evaluations: MOCK_CELLS,
};

const SCREENING_POINTS: ScreeningScatterPoint[] = MOCK_CELLS.map((c) => ({
  cell_id: c.cell_id,
  channel_id: c.channel_id,
  k_value_mv_day: c.k_value_mv_day,
  dcir_mohm: c.dcir_mohm,
  actual_capacity_ah: c.actual_capacity_ah,
  grade: c.grade,
  is_micro_short: c.k_value_mv_day >= 0.15,
  is_high_dcir: c.dcir_mohm >= 1.8,
}));

export const MOCK_SCREENING: ScreeningScatterResponse = {
  k_threshold_mv_day: 0.15,
  dcir_threshold_mohm: 1.8,
  cells: SCREENING_POINTS,
};

const SPC_POINTS: SPCPositionPoint[] = MOCK_CELLS.map((c, i) => ({
  channel_id: c.channel_id,
  cell_id: c.cell_id,
  capacity_ah: c.actual_capacity_ah,
  subgroup_id: Math.floor(i / 4) + 1,
}));

export const MOCK_SPC: SPCSummaryResponse = {
  metric_name: "Actual Capacity (Ah)",
  mean: 49.88,
  std_dev: 0.22,
  usl: 51.5,
  lsl: 48.5,
  ucl: 50.54,
  lcl: 49.22,
  cp: 1.52,
  cpk: 1.42,
  pp: 1.48,
  ppk: 1.38,
  is_capable: true,
  data_points: SPC_POINTS,
};

export const MOCK_NOVONIX: NovonixDatasetResponse = {
  metadata: {
    cell_id: "NOVONIX-LFP-8001",
    channel_name: "Channel 4",
    protocol: "High-Precision Coulombic Efficiency & DCIR",
    total_runtime_h: 48.5,
    total_rows: 12500,
    total_steps: 12,
    measured_capacity_ah: 2.14,
    nominal_capacity_ah: 2.1,
    min_voltage_v: 2.5,
    max_voltage_v: 3.65,
    mean_dcir_mohm: 14.8,
    mean_temp_c: 25.2,
  },
  telemetry: Array.from({ length: 60 }, (_, i) => ({
    runtime_h: parseFloat(((i * 0.8).toFixed(2))),
    voltage_v: parseFloat((3.2 + Math.sin(i / 15) * 0.25).toFixed(3)),
    current_a: 1.05,
    capacity_ah: parseFloat(((i / 60) * 2.1).toFixed(3)),
    temp_c: parseFloat((25.0 + Math.sin(i / 10) * 1.5).toFixed(2)),
    step_number: 1,
  })),
  vq_curve: Array.from({ length: 50 }, (_, i) => ({
    capacity_ah: parseFloat(((i / 50) * 2.1).toFixed(3)),
    voltage_v: parseFloat((2.8 + Math.pow(i / 50, 0.4) * 0.7).toFixed(3)),
    step_type: "CC_Chg",
  })),
  dqdv_curve: {
    v_grid: [3.8156, 3.8174, 3.8192, 3.821, 3.8227, 3.8245, 3.8263, 3.8281, 3.8299, 3.8317, 3.8335, 3.8353, 3.837, 3.8388, 3.8406, 3.8424, 3.8442, 3.846, 3.8478, 3.8496, 3.8513, 3.8531, 3.8549, 3.8567, 3.8585, 3.8603, 3.8621, 3.8639, 3.8656, 3.8674, 3.8692, 3.871, 3.8728, 3.8746, 3.8764, 3.8782, 3.8799, 3.8817, 3.8835, 3.8853, 3.8871, 3.8889, 3.8907, 3.8925, 3.8942, 3.896, 3.8978, 3.8996, 3.9014, 3.9032, 3.905, 3.9068, 3.9085, 3.9103, 3.9121, 3.9139, 3.9157, 3.9175, 3.9193, 3.9211, 3.9228, 3.9246, 3.9264, 3.9282, 3.93, 3.9318, 3.9336, 3.9354, 3.9371, 3.9389, 3.9407, 3.9425, 3.9443, 3.9461, 3.9479, 3.9496, 3.9514, 3.9532, 3.955, 3.9568, 3.9586, 3.9604, 3.9622, 3.9639, 3.9657, 3.9675, 3.9693, 3.9711, 3.9729, 3.9747, 3.9765, 3.9782, 3.98, 3.9818, 3.9836, 3.9854, 3.9872, 3.989, 3.9908, 3.9925, 3.9943, 3.9961, 3.9979, 3.9997, 4.0015, 4.0033, 4.0051, 4.0068, 4.0086, 4.0104, 4.0122, 4.014, 4.0158, 4.0176, 4.0194, 4.0211, 4.0229, 4.0247, 4.0265, 4.0283, 4.0301, 4.0319, 4.0337, 4.0354, 4.0372, 4.039, 4.0408, 4.0426, 4.0444, 4.0462, 4.048, 4.0497, 4.0515, 4.0533, 4.0551, 4.0569, 4.0587, 4.0605, 4.0622, 4.064, 4.0658, 4.0676, 4.0694, 4.0712, 4.073, 4.0748, 4.0765, 4.0783, 4.0801, 4.0819, 4.0837, 4.0855, 4.0873, 4.0891, 4.0908, 4.0926, 4.0944, 4.0962, 4.098, 4.0998, 4.1016, 4.1034, 4.1051, 4.1069, 4.1087, 4.1105, 4.1123, 4.1141, 4.1159, 4.1177, 4.1194, 4.1212, 4.123, 4.1248, 4.1266, 4.1284, 4.1302, 4.132, 4.1337, 4.1355, 4.1373, 4.1391, 4.1409, 4.1427, 4.1445, 4.1463, 4.148, 4.1498, 4.1516, 4.1534, 4.1552, 4.157, 4.1588, 4.1606, 4.1623, 4.1641, 4.1659, 4.1677, 4.1695, 4.1713, 4.1731, 4.1749, 4.1766, 4.1784, 4.1802, 4.182, 4.1838, 4.1856, 4.1874, 4.1891, 4.1909, 4.1927, 4.1945, 4.1963, 4.1981, 4.1999, 4.2017, 4.2034, 4.2052, 4.207, 4.2088, 4.2106, 4.2124, 4.2142, 4.216, 4.2177, 4.2195, 4.2213, 4.2231, 4.2249, 4.2267, 4.2285, 4.2303, 4.232, 4.2338, 4.2356, 4.2374, 4.2392, 4.241, 4.2428, 4.2446, 4.2463, 4.2481, 4.2499, 4.2517, 4.2535, 4.2553, 4.2571, 4.2589, 4.2606, 4.2624, 4.2642, 4.266, 4.2678, 4.2696, 4.2714, 4.2732, 4.2749, 4.2767, 4.2785, 4.2803, 4.2821, 4.2839, 4.2857, 4.2875, 4.2892, 4.291, 4.2928, 4.2946, 4.2964, 4.2982, 4.3, 4.3018, 4.3035, 4.3053, 4.3071, 4.3089, 4.3107, 4.3125, 4.3143, 4.316, 4.3178, 4.3196, 4.3214, 4.3232, 4.325, 4.3268, 4.3286, 4.3303, 4.3321, 4.3339, 4.3357, 4.3375, 4.3393, 4.3411, 4.3429, 4.3446, 4.3464, 4.3482, 4.35],
    dqdv_smooth: [-0.4204, 1.7168, 3.5211, 5.0228, 6.2524, 7.24, 8.0162, 8.6113, 9.2094, 9.5242, 9.5403, 9.5816, 9.8539, 10.251, 10.755, 11.329, 11.9277, 12.5033, 13.0113, 13.4249, 13.7267, 13.9093, 13.9737, 13.9277, 13.7953, 13.6098, 13.4027, 13.1941, 12.9917, 12.7965, 12.6072, 12.4218, 12.238, 12.0565, 11.877, 11.7004, 11.5257, 11.3518, 11.1793, 11.0084, 10.84, 10.6739, 10.5101, 10.3495, 10.1907, 10.0352, 9.8823, 9.7315, 9.5847, 9.4408, 9.2993, 9.1618, 9.0269, 8.894, 8.7639, 8.6367, 8.5124, 8.3894, 8.2681, 8.1494, 8.0325, 7.9175, 7.8045, 7.6934, 7.5846, 7.4796, 7.3775, 7.2791, 7.1861, 7.0988, 7.0189, 6.9467, 6.8847, 6.8348, 6.7975, 6.7748, 6.7682, 6.7785, 6.8069, 6.8545, 6.9211, 7.0065, 7.1101, 7.2317, 7.3707, 7.5267, 7.7027, 7.9069, 8.1524, 8.4443, 8.7656, 9.0877, 9.3816, 9.6205, 9.7852, 9.8638, 9.8532, 9.7571, 9.5867, 9.3616, 9.1075, 8.8572, 8.6385, 8.4597, 8.3116, 8.1828, 8.0661, 7.9548, 7.8454, 7.736, 7.6263, 7.5157, 7.4029, 7.2869, 7.1649, 7.0369, 6.9019, 6.7597, 6.6109, 6.4571, 6.3016, 6.1463, 5.9951, 5.8512, 5.7185, 5.5994, 5.4957, 5.4087, 5.3376, 5.2828, 5.2432, 5.2173, 5.2051, 5.2076, 5.2276, 5.2687, 5.3337, 5.4232, 5.536, 5.6677, 5.8132, 5.966, 6.1192, 6.265, 6.3937, 6.4977, 6.5718, 6.6127, 6.6166, 6.6083, 6.6874, 6.9488, 7.3651, 7.8361, 8.2798, 8.6464, 8.906, 9.0391, 9.0339, 8.8865, 8.6029, 8.203, 7.7336, 7.2888, 6.9878, 6.858, 6.8145, 6.7856, 6.7542, 6.7222, 6.6921, 6.6652, 6.6412, 6.6196, 6.6007, 6.583, 6.5668, 6.5519, 6.5378, 6.5245, 6.5119, 6.5008, 6.4901, 6.4795, 6.4697, 6.4606, 6.451, 6.4417, 6.4331, 6.4245, 6.4162, 6.408, 6.4002, 6.3924, 6.3841, 6.376, 6.3682, 6.3605, 6.3528, 6.3446, 6.3358, 6.3273, 6.3191, 6.3108, 6.3015, 6.2922, 6.2835, 6.2743, 6.2643, 6.254, 6.2445, 6.2346, 6.2241, 6.2131, 6.2018, 6.1906, 6.1799, 6.1686, 6.1571, 6.1462, 6.1357, 6.125, 6.1136, 6.1028, 6.0927, 6.0824, 6.0721, 6.0616, 6.0512, 6.0412, 6.0321, 6.0229, 6.0141, 6.0057, 5.9973, 5.9891, 5.9811, 5.9743, 5.9678, 5.961, 5.954, 5.9473, 5.9409, 5.9346, 5.9286, 5.9224, 5.9164, 5.9109, 5.9053, 5.9002, 5.8954, 5.8909, 5.8866, 5.8822, 5.8782, 5.8747, 5.8711, 5.8677, 5.8646, 5.8611, 5.8578, 5.8547, 5.8517, 5.8489, 5.8461, 5.8434, 5.841, 5.8386, 5.836, 5.8334, 5.8311, 5.8296, 5.828, 5.8259, 5.8241, 5.8228, 5.8219, 5.8206, 5.82, 5.8199, 5.8197, 5.8202, 5.8207, 5.821, 5.8219, 5.8236, 5.8253, 5.827, 5.8297, 5.8334, 5.8379, 5.8439, 5.8524, 5.8613, 5.8703, 5.8789, 5.8869, 5.8937, 5.8989, 5.9021],
    peak_v: 3.8549,
    peak_height: 13.9737,
  },
  dcir_pulses: [
    {
      step: 3,
      type: "Discharge Pulse",
      current_a: 2.1,
      v_mean: 3.28,
      v_start: 3.32,
      v_end: 3.29,
      delta_v: 0.031,
      duration_s: 10,
      dcir_mohm: 14.8,
      temp_c: 25.1,
    },
  ],
  steps: [
    {
      step_number: 1,
      step_type: "Rest",
      start_time_h: 0.0,
      duration_s: 3600,
      avg_current_a: 0.0,
      min_v: 3.25,
      max_v: 3.25,
      dcir_mohm: null,
      point_count: 360,
    },
    {
      step_number: 2,
      step_type: "CC_Chg",
      start_time_h: 1.0,
      duration_s: 7200,
      avg_current_a: 1.05,
      min_v: 3.25,
      max_v: 3.65,
      dcir_mohm: 14.5,
      point_count: 720,
    },
  ],
};

export const MOCK_NEWARE: NewareDatasetResponse = {
  metadata: {
    cell_id: "NEWARE-LFP-50A-FAST",
    cycler: "Neware CT-4008T-5V100A",
    test_type: "Multi-Rate Fast Charge Qualification",
    total_runtime_h: 36.4,
    total_rows: 18400,
    total_steps: 16,
    nominal_capacity_ah: 50.0,
    measured_capacity_ah: 49.82,
    min_voltage_v: 2.5,
    max_voltage_v: 3.65,
    max_discharge_current_a: 150.0,
    mean_temp_c: 27.8,
    time_bug_resolved: true,
    quarantine_events_count: 0,
  },
  telemetry: Array.from({ length: 50 }, (_, i) => ({
    runtime_h: parseFloat(((i * 0.7).toFixed(2))),
    voltage_v: parseFloat((3.1 + (i / 50) * 0.5).toFixed(3)),
    current_a: 50.0,
    capacity_ah: parseFloat(((i / 50) * 50.0).toFixed(2)),
    temp_c: parseFloat((25.0 + (i / 50) * 8.5).toFixed(2)),
    step_index: 2,
    step_type: "CC_Chg",
  })),
  rate_curves: Array.from({ length: 40 }, (_, i) => ({
    capacity_ah: parseFloat(((i / 40) * 50.0).toFixed(2)),
    voltage_v: parseFloat((3.1 + Math.pow(i / 40, 0.35) * 0.48).toFixed(3)),
    rate_label: "1.0C",
    c_rate: 1.0,
  })),
  dqdv_curve: {
    v_grid: [3.2234, 3.2272, 3.2309, 3.2347, 3.2385, 3.2422, 3.246, 3.2498, 3.2535, 3.2573, 3.2611, 3.2648, 3.2686, 3.2724, 3.2762, 3.2799, 3.2837, 3.2875, 3.2912, 3.295, 3.2988, 3.3025, 3.3063, 3.3101, 3.3138, 3.3176, 3.3214, 3.3251, 3.3289, 3.3327, 3.3364, 3.3402, 3.344, 3.3477, 3.3515, 3.3553, 3.359, 3.3628, 3.3666, 3.3703, 3.3741, 3.3779, 3.3817, 3.3854, 3.3892, 3.393, 3.3967, 3.4005, 3.4043, 3.408, 3.4118, 3.4156, 3.4193, 3.4231, 3.4269, 3.4306, 3.4344, 3.4382, 3.4419, 3.4457, 3.4495, 3.4532, 3.457, 3.4608, 3.4645, 3.4683, 3.4721, 3.4758, 3.4796, 3.4834, 3.4872, 3.4909, 3.4947, 3.4985, 3.5022, 3.506, 3.5098, 3.5135, 3.5173, 3.5211, 3.5248, 3.5286, 3.5324, 3.5361, 3.5399, 3.5437, 3.5474, 3.5512, 3.555, 3.5587, 3.5625, 3.5663, 3.57, 3.5738, 3.5776, 3.5813, 3.5851, 3.5889, 3.5927, 3.5964, 3.6002, 3.604, 3.6077, 3.6115, 3.6153, 3.619, 3.6228, 3.6266, 3.6303, 3.6341, 3.6379, 3.6416, 3.6454, 3.6492, 3.6529, 3.6567, 3.6605, 3.6642, 3.668, 3.6718, 3.6755, 3.6793, 3.6831, 3.6869, 3.6906, 3.6944, 3.6982, 3.7019, 3.7057, 3.7095, 3.7132, 3.717, 3.7208, 3.7245, 3.7283, 3.7321, 3.7358, 3.7396, 3.7434, 3.7471, 3.7509, 3.7547, 3.7584, 3.7622, 3.766, 3.7697, 3.7735, 3.7773, 3.781, 3.7848, 3.7886, 3.7924, 3.7961, 3.7999, 3.8037, 3.8074, 3.8112, 3.815, 3.8187, 3.8225, 3.8263, 3.83, 3.8338, 3.8376, 3.8413, 3.8451, 3.8489, 3.8526, 3.8564, 3.8602, 3.8639, 3.8677, 3.8715, 3.8752, 3.879, 3.8828, 3.8865, 3.8903, 3.8941, 3.8979, 3.9016, 3.9054, 3.9092, 3.9129, 3.9167, 3.9205, 3.9242, 3.928, 3.9318, 3.9355, 3.9393, 3.9431, 3.9468, 3.9506, 3.9544, 3.9581, 3.9619, 3.9657, 3.9694, 3.9732, 3.977, 3.9807, 3.9845, 3.9883, 3.9921, 3.9958, 3.9996, 4.0034, 4.0071, 4.0109, 4.0147, 4.0184, 4.0222, 4.026, 4.0297, 4.0335, 4.0373, 4.041, 4.0448, 4.0486, 4.0523, 4.0561, 4.0599, 4.0636, 4.0674, 4.0712, 4.0749, 4.0787, 4.0825, 4.0862, 4.09, 4.0938, 4.0976, 4.1013, 4.1051, 4.1089, 4.1126, 4.1164, 4.1202, 4.1239, 4.1277, 4.1315, 4.1352, 4.139, 4.1428, 4.1465, 4.1503, 4.1541, 4.1578, 4.1616, 4.1654, 4.1691, 4.1729, 4.1767, 4.1804, 4.1842, 4.188, 4.1917, 4.1955, 4.1993, 4.2031, 4.2068, 4.2106, 4.2144, 4.2181, 4.2219, 4.2257, 4.2294, 4.2332, 4.237, 4.2407, 4.2445, 4.2483, 4.252, 4.2558, 4.2596, 4.2633, 4.2671, 4.2709, 4.2746, 4.2784, 4.2822, 4.2859, 4.2897, 4.2935, 4.2972, 4.301, 4.3048, 4.3086, 4.3123, 4.3161, 4.3199, 4.3236, 4.3274, 4.3312, 4.3349, 4.3387, 4.3425, 4.3462, 4.35],
    dqdv_smooth: [0.0372, 0.0384, 0.047, 0.0616, 0.0809, 0.1036, 0.1283, 0.1538, 0.1778, 0.1999, 0.2182, 0.23, 0.2336, 0.2361, 0.2434, 0.2524, 0.2597, 0.2649, 0.2697, 0.2765, 0.2852, 0.2943, 0.3019, 0.3087, 0.3159, 0.3226, 0.3284, 0.335, 0.3433, 0.352, 0.3595, 0.3668, 0.3757, 0.385, 0.3923, 0.3979, 0.4036, 0.4103, 0.4178, 0.4255, 0.433, 0.4403, 0.4491, 0.459, 0.4682, 0.4776, 0.4883, 0.4981, 0.5066, 0.5162, 0.5266, 0.5365, 0.546, 0.5557, 0.5657, 0.5746, 0.5842, 0.5948, 0.6047, 0.6156, 0.6269, 0.6379, 0.6491, 0.661, 0.6735, 0.687, 0.6986, 0.7093, 0.7218, 0.7347, 0.7474, 0.7599, 0.773, 0.7866, 0.8004, 0.8143, 0.8283, 0.8429, 0.8583, 0.8731, 0.8863, 0.901, 0.9187, 0.9364, 0.9522, 0.968, 0.9849, 1.0024, 1.0207, 1.04, 1.0598, 1.078, 1.0969, 1.1172, 1.1374, 1.1579, 1.1797, 1.2004, 1.2205, 1.2415, 1.2642, 1.2882, 1.3117, 1.3373, 1.3632, 1.3878, 1.4143, 1.4424, 1.4698, 1.4971, 1.5266, 1.557, 1.5871, 1.6205, 1.6561, 1.6899, 1.7253, 1.7658, 1.8073, 1.847, 1.8869, 1.9143, 1.8887, 1.6104, 1.0623, 1.1249, 2.415, 4.5391, 7.0173, 9.5208, 11.8082, 13.7192, 15.1318, 15.9487, 16.1151, 15.5723, 14.3022, 12.4059, 10.4671, 9.4288, 9.3241, 9.6087, 10.1312, 10.7892, 11.4286, 11.942, 12.2376, 12.4167, 12.5217, 11.1729, 11.1137, 15.4027, 21.8769, 28.7443, 35.1881, 40.7125, 44.8829, 47.3326, 47.7892, 46.1549, 42.4837, 37.1056, 30.3606, 22.8992, 18.633, 17.9166, 17.2769, 16.3908, 15.4939, 14.6597, 13.8927, 13.1728, 12.4808, 11.8337, 11.2307, 10.6897, 10.1938, 9.7621, 9.466, 9.331, 9.3735, 9.5977, 9.9995, 10.534, 11.1188, 11.6791, 12.1779, 12.5893, 12.863, 12.9769, 12.9216, 12.7468, 12.5105, 12.2365, 11.9838, 11.7589, 11.5676, 11.5147, 11.7281, 12.1853, 12.8034, 13.4842, 14.0729, 14.444, 14.546, 14.3796, 13.9034, 13.107, 12.0674, 10.8408, 9.5426, 8.3886, 7.4857, 6.7779, 6.2143, 5.7589, 5.3519, 4.977, 4.6712, 4.4211, 4.1994, 4.0244, 3.8938, 3.803, 3.745, 3.7246, 3.7366, 3.7323, 3.7044, 3.8406, 4.4055, 5.4133, 6.6375, 7.8496, 8.9286, 9.7991, 10.3899, 10.6756, 10.6426, 10.2943, 9.6463, 8.7581, 7.8264, 7.1382, 6.8454, 6.8061, 6.7969, 6.7612, 6.7216, 6.6789, 6.6287, 6.5776, 6.5273, 6.4788, 6.4213, 6.3588, 6.3053, 6.2396, 6.169, 6.1086, 6.0343, 5.9495, 5.8694, 5.7904, 5.7063, 5.612, 5.5183, 5.4272, 5.327, 5.2207, 5.1177, 5.011, 4.9049, 4.8028, 4.6978, 4.5902, 4.4917, 4.3997, 4.3026, 4.2089, 4.122, 4.0359, 3.9558, 3.8838, 3.8153, 3.753, 3.702, 3.6587, 3.6339, 3.6266, 3.6308, 3.1906, 2.6912, 2.4711, 2.6683, 3.4406, 4.946, 7.3422, 10.7872, 15.4388],
    peak_v: 3.8187,
    peak_height: 47.7892,
  },
  rate_retention: [
    { rate_c: 0.5, rate_label: "0.5C", current_a: 25.0, capacity_ah: 50.2, retention_pct: 100.0, duration_min: 120, energy_wh: 165.0 },
    { rate_c: 1.0, rate_label: "1.0C", current_a: 50.0, capacity_ah: 49.8, retention_pct: 99.2, duration_min: 60, energy_wh: 163.5 },
    { rate_c: 2.0, rate_label: "2.0C", current_a: 100.0, capacity_ah: 48.6, retention_pct: 96.8, duration_min: 29.5, energy_wh: 158.0 },
    { rate_c: 3.0, rate_label: "3.0C", current_a: 150.0, capacity_ah: 46.9, retention_pct: 93.4, duration_min: 19.0, energy_wh: 151.2 },
  ],
  steps: [
    {
      step_index: 1,
      step_type: "Rest",
      start_time_h: 0.0,
      duration_s: 900,
      avg_current_a: 0.0,
      capacity_ah: 0.0,
      min_v: 3.28,
      max_v: 3.28,
      point_count: 90,
    },
  ],
};

export const MOCK_LFP: LfpDatasetResponse = {
  metadata: {
    cell_id: "LG_Chem__LiFePO4_50Ah",
    manufacturer: "LG Chem",
    positive_electrode: "LiFePO4",
    negative_electrode: "graphite",
    nominal_capacity_ah: 49.0,
    measured_capacity_ah: 50.001,
    nominal_voltage_v: 3.2,
    min_voltage_v: 2.5,
    max_voltage_v: 3.6,
    total_runtime_h: 148.1,
    total_rows: 355545,
    total_steps: 12,
    cell_weight_g: 850.0,
    plateau_fraction_pct: 81.8,
  },
  telemetry: [
    // Charge half-cycle (0h to 12.25h) at C/12 (+4.08A)
    ...Array.from({ length: 50 }, (_, i) => {
      const frac = i / 49;
      const tH = frac * 12.25;
      const v = frac < 0.1
        ? 3.10 + frac * 2.4
        : frac > 0.9
        ? 3.42 + (frac - 0.9) * 2.3
        : 3.34 + frac * 0.08;
      return {
        runtime_h: parseFloat(tH.toFixed(2)),
        voltage_v: parseFloat(v.toFixed(3)),
        current_a: 4.08,
        capacity_ah: parseFloat((frac * 50.0).toFixed(2)),
        soc: parseFloat(frac.toFixed(2)),
        step_type: "Charge",
        c_rate: "C/12 (0.08C)",
      };
    }),
    // Discharge half-cycle (12.25h to 24.5h) at C/12 (-4.08A)
    ...Array.from({ length: 50 }, (_, i) => {
      const frac = i / 49;
      const tH = 12.25 + frac * 12.25;
      const dFrac = 1 - frac;
      const v = frac < 0.1
        ? 3.38 - frac * 0.8
        : frac > 0.9
        ? 3.26 - (frac - 0.9) * 4.6
        : 3.30 - frac * 0.05;
      return {
        runtime_h: parseFloat(tH.toFixed(2)),
        voltage_v: parseFloat(v.toFixed(3)),
        current_a: -4.08,
        capacity_ah: parseFloat((dFrac * 50.0).toFixed(2)),
        soc: parseFloat(dFrac.toFixed(2)),
        step_type: "Discharge",
        c_rate: "C/12 (0.08C)",
      };
    }),
  ],
  vq_curves: [
    // C/12 Charge (0.08C - 4.08A)
    ...Array.from({ length: 45 }, (_, i) => {
      const q = (i / 44) * 50.0;
      const frac = i / 44;
      const v = frac < 0.08
        ? 3.05 + frac * 3.75
        : frac > 0.92
        ? 3.42 + (frac - 0.92) * 2.875
        : 3.35 + frac * 0.07;
      return {
        capacity_ah: parseFloat(q.toFixed(2)),
        voltage_v: parseFloat(v.toFixed(3)),
        rate_label: "C/12 Charge (4.08A)",
        step_type: "Charge",
      };
    }),
    // C/12 Discharge (0.08C - 4.08A)
    ...Array.from({ length: 45 }, (_, i) => {
      const q = (i / 44) * 50.0;
      const frac = i / 44;
      const v = frac < 0.08
        ? 3.35 - frac * 0.75
        : frac > 0.92
        ? 3.27 - (frac - 0.92) * 3.375
        : 3.29 - frac * 0.04;
      return {
        capacity_ah: parseFloat(q.toFixed(2)),
        voltage_v: parseFloat(v.toFixed(3)),
        rate_label: "C/12 Discharge (4.08A)",
        step_type: "Discharge",
      };
    }),
    // C/6 Charge (0.17C - 8.17A) - Higher overpotential
    ...Array.from({ length: 45 }, (_, i) => {
      const q = (i / 44) * 49.5;
      const frac = i / 44;
      const v = frac < 0.08
        ? 3.12 + frac * 3.8
        : frac > 0.92
        ? 3.45 + (frac - 0.92) * 2.5
        : 3.40 + frac * 0.06;
      return {
        capacity_ah: parseFloat(q.toFixed(2)),
        voltage_v: parseFloat(v.toFixed(3)),
        rate_label: "C/6 Charge (8.17A)",
        step_type: "Charge",
      };
    }),
    // C/6 Discharge (0.17C - 8.17A) - Lower overpotential
    ...Array.from({ length: 45 }, (_, i) => {
      const q = (i / 44) * 49.5;
      const frac = i / 44;
      const v = frac < 0.08
        ? 3.30 - frac * 0.8
        : frac > 0.92
        ? 3.22 - (frac - 0.92) * 3.25
        : 3.24 - frac * 0.04;
      return {
        capacity_ah: parseFloat(q.toFixed(2)),
        voltage_v: parseFloat(v.toFixed(3)),
        rate_label: "C/6 Discharge (8.17A)",
        step_type: "Discharge",
      };
    }),
  ],
  dqdv_curve: {
    v_grid: [2.95, 2.9523, 2.9546, 2.9569, 2.9592, 2.9614, 2.9637, 2.966, 2.9683, 2.9706, 2.9729, 2.9752, 2.9775, 2.9798, 2.982, 2.9843, 2.9866, 2.9889, 2.9912, 2.9935, 2.9958, 2.9981, 3.0004, 3.0027, 3.0049, 3.0072, 3.0095, 3.0118, 3.0141, 3.0164, 3.0187, 3.021, 3.0233, 3.0255, 3.0278, 3.0301, 3.0324, 3.0347, 3.037, 3.0393, 3.0416, 3.0439, 3.0461, 3.0484, 3.0507, 3.053, 3.0553, 3.0576, 3.0599, 3.0622, 3.0645, 3.0667, 3.069, 3.0713, 3.0736, 3.0759, 3.0782, 3.0805, 3.0828, 3.0851, 3.0873, 3.0896, 3.0919, 3.0942, 3.0965, 3.0988, 3.1011, 3.1034, 3.1057, 3.108, 3.1102, 3.1125, 3.1148, 3.1171, 3.1194, 3.1217, 3.124, 3.1263, 3.1286, 3.1308, 3.1331, 3.1354, 3.1377, 3.14, 3.1423, 3.1446, 3.1469, 3.1492, 3.1514, 3.1537, 3.156, 3.1583, 3.1606, 3.1629, 3.1652, 3.1675, 3.1698, 3.172, 3.1743, 3.1766, 3.1789, 3.1812, 3.1835, 3.1858, 3.1881, 3.1904, 3.1927, 3.1949, 3.1972, 3.1995, 3.2018, 3.2041, 3.2064, 3.2087, 3.211, 3.2133, 3.2155, 3.2178, 3.2201, 3.2224, 3.2247, 3.227, 3.2293, 3.2316, 3.2339, 3.2361, 3.2384, 3.2407, 3.243, 3.2453, 3.2476, 3.2499, 3.2522, 3.2545, 3.2567, 3.259, 3.2613, 3.2636, 3.2659, 3.2682, 3.2705, 3.2728, 3.2751, 3.2773, 3.2796, 3.2819, 3.2842, 3.2865, 3.2888, 3.2911, 3.2934, 3.2957, 3.298, 3.3002, 3.3025, 3.3048, 3.3071, 3.3094, 3.3117, 3.314, 3.3163, 3.3186, 3.3208, 3.3231, 3.3254, 3.3277, 3.33, 3.3323, 3.3346, 3.3369, 3.3392, 3.3414, 3.3437, 3.346, 3.3483, 3.3506, 3.3529, 3.3552, 3.3575, 3.3598, 3.362, 3.3643, 3.3666, 3.3689, 3.3712, 3.3735, 3.3758, 3.3781, 3.3804, 3.3827, 3.3849, 3.3872, 3.3895, 3.3918, 3.3941, 3.3964, 3.3987, 3.401, 3.4033, 3.4055, 3.4078, 3.4101, 3.4124, 3.4147, 3.417, 3.4193, 3.4216, 3.4239, 3.4261, 3.4284, 3.4307, 3.433, 3.4353, 3.4376, 3.4399, 3.4422, 3.4445, 3.4467, 3.449, 3.4513, 3.4536, 3.4559, 3.4582, 3.4605, 3.4628, 3.4651, 3.4673, 3.4696, 3.4719, 3.4742, 3.4765, 3.4788, 3.4811, 3.4834, 3.4857, 3.488, 3.4902, 3.4925, 3.4948, 3.4971, 3.4994, 3.5017, 3.504, 3.5063, 3.5086, 3.5108, 3.5131, 3.5154, 3.5177, 3.52],
    charge_dqdv: [4.17, 4.26, 4.35, 4.44, 4.53, 4.61, 4.69, 4.78, 4.91, 4.97, 4.89, 4.93, 5.05, 5.02, 5.08, 5.24, 5.3, 5.23, 5.26, 5.4, 5.35, 5.42, 5.65, 5.7, 5.59, 5.64, 5.79, 5.73, 5.8, 6.02, 6.12, 6.04, 6.04, 6.18, 6.15, 6.24, 6.46, 6.4, 6.35, 6.56, 6.73, 6.63, 6.71, 6.97, 6.94, 6.86, 7.02, 7.16, 7.08, 7.16, 7.35, 7.27, 7.4, 7.67, 7.73, 7.6, 7.65, 7.89, 7.81, 7.9, 8.16, 8.25, 8.16, 8.2, 8.41, 8.34, 8.48, 8.81, 8.93, 8.79, 8.85, 9.14, 9.04, 9.15, 9.49, 9.47, 9.41, 9.65, 9.92, 9.78, 9.87, 10.25, 10.18, 10.09, 10.38, 10.62, 10.45, 10.57, 10.96, 10.89, 11.02, 11.42, 11.59, 11.36, 11.41, 11.82, 11.72, 11.86, 12.36, 12.54, 12.39, 12.54, 12.98, 12.83, 12.98, 13.55, 13.82, 13.62, 13.76, 14.33, 14.21, 14.44, 15.18, 15.5, 15.3, 15.51, 16.18, 15.84, 15.88, 16.06, 7.12, 0, 11.57, 37.09, 67.43, 101.83, 137.33, 164.68, 185.16, 199.41, 203.68, 195.42, 177.84, 151.81, 114.95, 89.01, 81.42, 77.49, 73.07, 73.36, 76.36, 74.28, 74.89, 78.36, 79.48, 77.7, 79.42, 85.38, 88.17, 93.46, 100.96, 105.07, 104.76, 104.49, 104.43, 97.11, 93.31, 79.16, 38.17, 63.72, 184.02, 327.27, 466.01, 603.43, 729.43, 812.69, 854.43, 856.46, 809.3, 711.12, 576.58, 411.17, 248.92, 176.79, 151.01, 85.79, 12.21, 24.69, 127.24, 243.99, 384.33, 534.83, 658.57, 748.34, 806.24, 826.48, 793.75, 714.59, 590.08, 422.01, 266.39, 191.59, 157.29, 114.77, 93.67, 84.28, 68.46, 54.83, 49.0, 45.99, 38.78, 35.19, 33.49, 29.73, 26.19, 24.47, 23.27, 20.75, 19.26, 18.56, 16.95, 15.3, 14.52, 13.89, 12.58, 11.87, 11.46, 10.53, 10.09, 9.84, 9.28, 8.54, 8.06, 7.81, 7.27, 6.92, 6.75, 6.39, 5.9, 5.59, 5.39, 5.04, 4.86, 4.72, 4.45, 4.15, 3.97, 3.87, 3.64, 3.48, 3.41, 3.28, 3.09, 2.98, 2.88, 2.8, 2.73, 2.68, 2.65, 2.63],
    discharge_dqdv: [5.83, 5.99, 6.13, 6.26, 6.38, 6.49, 6.58, 6.67, 6.73, 6.84, 6.82, 6.94, 7.14, 7.04, 7.0, 7.13, 7.26, 7.35, 7.35, 7.53, 7.62, 7.58, 7.67, 7.73, 7.75, 7.82, 7.84, 7.86, 8.15, 8.29, 8.26, 8.27, 8.38, 8.58, 8.65, 8.78, 8.82, 8.75, 8.88, 8.93, 8.98, 9.22, 9.31, 9.16, 9.15, 9.44, 9.68, 9.73, 9.8, 9.75, 9.7, 10.0, 10.26, 10.27, 10.44, 10.68, 10.71, 10.85, 10.89, 11.12, 11.34, 11.33, 11.36, 11.16, 11.35, 11.57, 11.64, 11.91, 12.33, 12.67, 12.86, 13.2, 13.49, 14.08, 14.23, 14.41, 14.78, 14.86, 15.35, 15.91, 16.75, 17.95, 18.82, 20.86, 24.17, 28.25, 34.3, 42.47, 52.26, 66.48, 92.86, 126.07, 154.74, 175.47, 187.07, 188.62, 180.05, 166.19, 146.12, 121.42, 97.64, 75.21, 57.22, 49.45, 57.18, 69.35, 76.62, 82.45, 85.35, 85.41, 84.91, 85.46, 84.81, 85.96, 90.08, 94.02, 100.68, 110.39, 121.6, 132.92, 141.68, 145.69, 147.61, 145.32, 149.74, 157.24, 168.17, 176.38, 189.05, 235.53, 305.92, 387.19, 485.37, 597.36, 685.75, 733.62, 747.03, 724.58, 673.99, 592.93, 490.67, 372.68, 261.62, 183.39, 123.4, 90.06, 105.86, 127.08, 121.66, 209.28, 417.11, 624.18, 774.71, 870.22, 911.63, 896.49, 827.71, 715.21, 567.28, 395.78, 216.63, 32.63, 0, 0, 0, 14.66, 13.08, 11.24, 10.01, 9.2, 8.43, 7.55, 6.93, 6.35, 5.78, 5.52, 5.21, 4.96, 4.71, 4.37, 4.15, 3.94, 3.78, 3.71, 3.55, 3.39, 3.28, 3.17, 3.0, 2.83, 2.75, 2.68, 2.61, 2.47, 2.35, 2.29, 2.19, 2.12, 2.08, 1.99, 1.9, 1.8, 1.68, 1.6, 1.54, 1.49, 1.43, 1.34, 1.26, 1.19, 1.12, 1.07, 1.02, 0.95, 0.87, 0.81, 0.74, 0.66, 0.57, 0.49, 0.4, 0.31, 0.23, 0.17, 0.1, 0.06, 0.04, 0.02, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    charge_peak_v: 3.332,
    charge_peak_height: 856.5,
    discharge_peak_v: 3.303,
    discharge_peak_height: 911.6,
    delta_v_hysteresis_mv: 29.0,
  },
  steps: [
    {
      step_index: 1,
      regime: "Constant Current",
      step_name: "C/12 Quasi-Equilibrium Formation Charge",
      c_rate: "C/12 (0.08C)",
      step_type: "Charge",
      duration_s: 43920,
      duration_h: 12.2,
      current_a: 4.08,
      capacity_ah: 50.0,
      energy_wh: 165.2,
      min_v: 2.5,
      max_v: 3.6,
      point_count: 44000,
    },
    {
      step_index: 2,
      regime: "Constant Current",
      step_name: "C/12 Quasi-Equilibrium Full Discharge",
      c_rate: "C/12 (0.08C)",
      step_type: "Discharge",
      duration_s: 43920,
      duration_h: 12.2,
      current_a: 4.08,
      capacity_ah: 50.0,
      energy_wh: 160.8,
      min_v: 2.5,
      max_v: 3.6,
      point_count: 44000,
    },
    {
      step_index: 3,
      regime: "Constant Current",
      step_name: "C/6 Fast Reference Benchmark Charge",
      c_rate: "C/6 (0.17C)",
      step_type: "Charge",
      duration_s: 21960,
      duration_h: 6.1,
      current_a: 8.17,
      capacity_ah: 49.8,
      energy_wh: 164.1,
      min_v: 2.5,
      max_v: 3.6,
      point_count: 22000,
    },
    {
      step_index: 4,
      regime: "Constant Current",
      step_name: "C/6 Fast Reference Benchmark Discharge",
      c_rate: "C/6 (0.17C)",
      step_type: "Discharge",
      duration_s: 21960,
      duration_h: 6.1,
      current_a: 8.17,
      capacity_ah: 49.7,
      energy_wh: 159.4,
      min_v: 2.5,
      max_v: 3.6,
      point_count: 22000,
    },
    {
      step_index: 5,
      regime: "GITT Titration",
      step_name: "GITT Phase Initiation Pulses (0% to 20% SOC)",
      c_rate: "0.33C (16.33A)",
      step_type: "Titration Pulse",
      duration_s: 21600,
      duration_h: 6.0,
      current_a: 16.33,
      capacity_ah: 10.0,
      energy_wh: 32.2,
      min_v: 2.5,
      max_v: 3.28,
      point_count: 12,
    },
    {
      step_index: 6,
      regime: "GITT Titration",
      step_name: "GITT Two-Phase Equilibrium Plateau (20% to 80% SOC)",
      c_rate: "0.33C (16.33A)",
      step_type: "Titration Pulse",
      duration_s: 259200,
      duration_h: 72.0,
      current_a: 16.33,
      capacity_ah: 30.0,
      energy_wh: 101.4,
      min_v: 3.28,
      max_v: 3.42,
      point_count: 32,
    },
    {
      step_index: 7,
      regime: "GITT Titration",
      step_name: "GITT High-SOC Delithiation End Phase (80% to 100% SOC)",
      c_rate: "0.33C (16.33A)",
      step_type: "Titration Pulse",
      duration_s: 72000,
      duration_h: 20.0,
      current_a: 16.33,
      capacity_ah: 10.0,
      energy_wh: 34.8,
      min_v: 3.42,
      max_v: 3.6,
      point_count: 14,
    },
    {
      step_index: 8,
      regime: "GITT Titration",
      step_name: "GITT Open-Circuit Potential Relaxation Final Rest",
      c_rate: "0.0C (Rest)",
      step_type: "Relaxation Rest",
      duration_s: 73462,
      duration_h: 20.4,
      current_a: 0.0,
      capacity_ah: 0.0,
      energy_wh: 0.0,
      min_v: 3.33,
      max_v: 3.35,
      point_count: 35500,
    },
    {
      step_index: 9,
      regime: "Dynamic EV Drive",
      step_name: "EV Drive Cycle Phase 1: Urban Transient Stop & Go",
      c_rate: "Dynamic (-0.4C to +0.7C)",
      step_type: "Dynamic Swings",
      duration_s: 5400,
      duration_h: 1.5,
      current_a: 8.45,
      capacity_ah: 8.2,
      energy_wh: 26.9,
      min_v: 3.21,
      max_v: 3.34,
      point_count: 45000,
    },
    {
      step_index: 10,
      regime: "Dynamic EV Drive",
      step_name: "EV Drive Cycle Phase 2: Highway High-Rate Discharges",
      c_rate: "Dynamic Peak (+47.2A)",
      step_type: "Peak Acceleration",
      duration_s: 6480,
      duration_h: 1.8,
      current_a: 18.6,
      capacity_ah: 12.8,
      energy_wh: 41.5,
      min_v: 3.13,
      max_v: 3.33,
      point_count: 55000,
    },
    {
      step_index: 11,
      regime: "Dynamic EV Drive",
      step_name: "EV Drive Cycle Phase 3: Regenerative Energy Recovery",
      c_rate: "Dynamic Regen (-25.3A)",
      step_type: "Regenerative Braking",
      duration_s: 4320,
      duration_h: 1.2,
      current_a: -12.2,
      capacity_ah: -5.4,
      energy_wh: -17.8,
      min_v: 3.24,
      max_v: 3.35,
      point_count: 42000,
    },
    {
      step_index: 12,
      regime: "Dynamic EV Drive",
      step_name: "EV Drive Cycle Phase 4: Final Depletion & Post-Drive Rest",
      c_rate: "0.0C (Rest)",
      step_type: "Post-Drive Rest",
      duration_s: 2599,
      duration_h: 0.72,
      current_a: 0.0,
      capacity_ah: 0.0,
      energy_wh: 0.0,
      min_v: 3.28,
      max_v: 3.29,
      point_count: 188000,
    },
  ],
  gitt_pulses: Array.from({ length: 25 }, (_, i) => {
    const soc = parseFloat((0.04 + (i / 25) * 0.92).toFixed(3));
    return {
      pulse_index: i + 1,
      soc,
      voltage_pulse_end: parseFloat((3.26 + Math.pow(soc, 0.5) * 0.22).toFixed(4)),
      ocv_relaxed: parseFloat((3.24 + Math.pow(soc, 0.5) * 0.19).toFixed(4)),
      current_a: -16.33,
      r_internal_mohm: parseFloat((4.5 + Math.sin(soc * Math.PI) * 1.5).toFixed(2)),
      d_li_cm2_s: parseFloat((2.5e-14 * (0.8 + 0.4 * Math.cos(soc * Math.PI * 2))).toExponential(2)),
    };
  }),
  gitt_timeline: Array.from({ length: 50 }, (_, i) => ({
    runtime_h: parseFloat(((i * 2.36).toFixed(2))),
    voltage_v: parseFloat((3.2 + Math.sin(i * 0.6) * 0.08 + (i / 50) * 0.18).toFixed(4)),
    current_a: (i % 2 === 0) ? -16.33 : 0.0,
    soc: parseFloat((i / 50).toFixed(3)),
  })),
  drive_profile: Array.from({ length: 60 }, (_, i) => ({
    time_s: i * 313.3,
    time_h: parseFloat(((i * 313.3) / 3600).toFixed(3)),
    voltage_v: parseFloat((3.32 - (i / 60) * 0.12 + Math.sin(i * 0.9) * 0.04).toFixed(4)),
    current_a: parseFloat((Math.sin(i * 0.8) * 30 + 5).toFixed(2)),
    net_ah: parseFloat(((i / 60) * 29.4).toFixed(3)),
    soc: parseFloat((0.8 - (i / 60) * 0.6).toFixed(3)),
  })),
};
