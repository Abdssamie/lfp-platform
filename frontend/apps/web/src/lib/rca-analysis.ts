import type { CellEvaluation } from "@/types/api";

export interface RcaAnalysis {
  stationCode: string;
  station: string;
  mechanism: string;
  action: string;
  isOutlier: boolean;
}

/**
 * Pure function mapping back-end formation test deviations (K-value, DCIR, Capacity)
 * to upstream Front-End and Mid-End Gigafactory manufacturing process stations (MES).
 */
export function getCellRcaAnalysis(cell: CellEvaluation, isFr: boolean): RcaAnalysis {
  const hasKAnomaly =
    cell.k_value_mv_day >= 0.20 ||
    cell.failure_reasons.some(
      (r) => r.toLowerCase().includes("k-value") || r.toLowerCase().includes("micro-short") || r.toLowerCase().includes("relaxation")
    );

  const hasDcirAnomaly =
    cell.dcir_mohm > 2.0 ||
    cell.failure_reasons.some(
      (r) => r.toLowerCase().includes("dcir") || r.toLowerCase().includes("internal resistance") || r.toLowerCase().includes("résistance")
    );

  const hasCapacityAnomaly =
    cell.actual_capacity_ah < 49.0 ||
    cell.failure_reasons.some(
      (r) => r.toLowerCase().includes("capacity") || r.toLowerCase().includes("capacité")
    );

  if (hasKAnomaly) {
    return {
      stationCode: "ST-04 (Mid-End)",
      station: isFr
        ? "Poste 04 : Bobinage & Refendage Découpe Tab"
        : "Station 04: Winding & Tab Slitting",
      mechanism: isFr
        ? "Micro-bavure métallique collectrice (>12 µm) perforant localement le séparateur céramique (courant de fuite parasite)"
        : "Metallic collector tab burr (>12 µm) puncturing ceramic separator coating (parasitic micro-short leakage)",
      action: isFr
        ? "Contrôle optique 3D d'usure des lames de découpe tab & vérification de tension d'enroulement"
        : "3D confocal inspection of slitting blades & winding tension calibration",
      isOutlier: true,
    };
  }

  if (hasDcirAnomaly) {
    return {
      stationCode: "ST-06 (Mid-End)",
      station: isFr
        ? "Poste 06 : Soudure Laser Tab-to-Busbar"
        : "Station 06: Laser Tab-to-Busbar Welding",
      mechanism: isFr
        ? "Résistance de contact interfaciale anormale due à une porosité de cordon ou dérive de puissance laser"
        : "Interfacial contact impedance anomaly due to weld pool porosity or laser peak power drift",
      action: isFr
        ? "Recalibrage de focalisation optique laser et essai destructif d'arrachement mécanique par échantillonnage"
        : "Laser optical focus recalibration and mechanical peel-force validation sampling",
      isOutlier: true,
    };
  }

  if (hasCapacityAnomaly) {
    return {
      stationCode: "ST-02 (Front-End)",
      station: isFr
        ? "Poste 02 : Enduction & Calandrage Électrode"
        : "Station 02: Slot-Die Coating & Calendering",
      mechanism: isFr
        ? "Sous-chargement massique d'électrode active (<15.2 mg/cm²) ou sur-densification calandre"
        : "Active mass loading deficit (<15.2 mg/cm²) or excessive calendering electrode compaction",
      action: isFr
        ? "Ajustement de lèvre de filière d'enduction et asservissement du profilomètre bêta-gauge en ligne"
        : "Slot-die lip gap adjustment and inline beta-gauge closed-loop regulation",
      isOutlier: true,
    };
  }

  return {
    stationCode: "ST-01..08",
    station: isFr
      ? "Ligne Amont Complète (Front-End & Mid-End)"
      : "Full Upstream Line (Front-End & Mid-End)",
    mechanism: isFr
      ? "Procédé sous contrôle statistique SPC (Cpk > 1.67) · Aucun écart de traçabilité matière ou machine"
      : "Process under strict SPC statistical control (Cpk > 1.67) · No raw material or machine drift detected",
    action: isFr
      ? "Maintien du régime nominal et validation du lot pour assemblage module EV"
      : "Maintain nominal operating window and validate batch release for EV pack module",
    isOutlier: false,
  };
}
