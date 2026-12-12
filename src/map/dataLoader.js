/**
 * Loads the 11 APEC 2027 Phu Quoc projects and their GeoJSON features.
 * Links each project to its category metadata and spatial geometry by ID.
 */

export async function loadProjectDataset() {
  const [projectsRes, geoRes] = await Promise.all([
    fetch('./data/projects.json', { cache: 'no-cache' }),
    fetch('./data/projects.geojson', { cache: 'no-cache' }),
  ]);

  if (!projectsRes.ok) {
    throw new Error(`Không thể tải data/projects.json (${projectsRes.status})`);
  }
  if (!geoRes.ok) {
    throw new Error(`Không thể tải data/projects.geojson (${geoRes.status})`);
  }

  const projectsData = await projectsRes.json();
  const geojson = await geoRes.json();

  const categories = Array.isArray(projectsData.categories) ? projectsData.categories : [];
  const categoriesById = new Map(categories.map((cat) => [cat.id, cat]));

  const featuresById = new Map();
  if (Array.isArray(geojson.features)) {
    for (const feature of geojson.features) {
      const id = feature?.properties?.projectId || feature?.id;
      if (id) {
        featuresById.set(id, feature);
      }
    }
  }

  const rawProjects = Array.isArray(projectsData.projects) ? projectsData.projects : [];
  const projects = rawProjects
    .map((proj, idx) => {
      const categoryInfo = categoriesById.get(proj.category) || {
        id: proj.category || 'other',
        name: 'Công trình APEC 2027',
        color: '#E1674C',
        inkColor: '#ffffff',
      };
      const feature = featuresById.get(proj.id) || null;
      const pin = Array.isArray(proj.pin)
        ? proj.pin
        : Array.isArray(feature?.properties?.anchor)
          ? feature.properties.anchor
          : [1884, 4742];

      return {
        ...proj,
        number: Number.isFinite(proj.number) ? proj.number : idx + 1,
        pin,
        categoryInfo,
        feature,
      };
    })
    .sort((a, b) => a.number - b.number);

  const projectsById = new Map(projects.map((p) => [p.id, p]));

  return {
    meta: projectsData.meta || {},
    categories,
    categoriesById,
    projects,
    projectsById,
    geojson,
  };
}
