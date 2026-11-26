import solisImg from '../assets/images/site_solis_restaurant_1795692045432.jpg';
import modaxImg from '../assets/images/site_modax_fashion_1795692046074.jpg';
import nexusImg from '../assets/images/site_nexus_crm_1795692046028.jpg';
import oasisImg from '../assets/images/site_oasis_hotel_1795692046149.jpg';
import vertexImg from '../assets/images/site_vertex_saas_1795692046926.jpg';
import edulearnImg from '../assets/images/site_edulearn_academy_1795692046603.jpg';

const PROJECT_IMAGE_MAP: Record<string, string> = {
  'site-001': solisImg,
  'site-002': modaxImg,
  'site-003': nexusImg,
  'site-004': oasisImg,
  'site-005': vertexImg,
  'site-006': modaxImg,
  'site-007': edulearnImg,
  'site-008': solisImg
};

const CATEGORY_FALLBACK_MAP: Record<string, string> = {
  restaurant: solisImg,
  shop: modaxImg,
  crm: nexusImg,
  hotel: oasisImg,
  landing: vertexImg,
  education: edulearnImg,
  portfolio: modaxImg,
  telegram: solisImg,
  webapp: vertexImg,
  corporate: nexusImg,
  blog: edulearnImg
};

export function getProjectImage(projectId: string, categorySlug: string, screenshots?: string[]): string {
  if (PROJECT_IMAGE_MAP[projectId]) {
    return PROJECT_IMAGE_MAP[projectId];
  }
  const first = screenshots?.[0];
  if (first && !first.includes('images.unsplash.com')) {
    return first;
  }
  return CATEGORY_FALLBACK_MAP[categorySlug] || vertexImg;
}
