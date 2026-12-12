import { renderAirportBlueprintModel } from './models/airportBlueprintCanvas.js';
import {
  renderLrtBlueprintModel,
  renderDt975BlueprintModel,
  renderApecBlvdBlueprintModel,
} from './models/transportBlueprints.js';
import {
  renderApecCenterBlueprintModel,
  renderBaiDatDoBlueprintModel,
} from './models/venueHospitalityBlueprints.js';
import { renderRixosBlueprintModel } from './models/rixosBlueprintCanvas.js';
import {
  renderScaBlueprintModel,
  renderSocBlueprintModel,
  renderCuaCanBlueprintModel,
} from './models/infraWaterBlueprints.js';
import { renderDuongDong2BlueprintModel } from './models/duongDong2BlueprintCanvas.js';

const MODEL_REGISTRY = {
  'pq-airport': renderAirportBlueprintModel,
  'pq-lrt': renderLrtBlueprintModel,
  'pq-dt975': renderDt975BlueprintModel,
  'pq-apec-center': renderApecCenterBlueprintModel,
  'pq-apec-blvd': renderApecBlvdBlueprintModel,
  'pq-bai-dat-do': renderBaiDatDoBlueprintModel,
  'pq-rixos-hon-thom': renderRixosBlueprintModel,
  'pq-sca': renderScaBlueprintModel,
  'pq-soc': renderSocBlueprintModel,
  'pq-cua-can-lake': renderCuaCanBlueprintModel,
  'pq-duong-dong-2': renderDuongDong2BlueprintModel,
};

/**
 * Returns the interactive Retina HTML5 Canvas architectural model descriptor
 * ({ title, subtitle, caption, svg, mount }) for any of the 11 APEC 2027 projects.
 *
 * @param {string} projectId
 * @param {'spatial' | 'operational'} [mode='spatial']
 */
export function renderProjectModel(projectId, mode = 'spatial') {
  const normalizedMode = mode === 'operational' ? 'operational' : 'spatial';
  const renderer = MODEL_REGISTRY[projectId] || renderAirportBlueprintModel;
  return renderer(normalizedMode);
}
