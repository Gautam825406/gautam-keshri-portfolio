import type { Experience, Profile, Project, SkillGroup } from "./types";
import data from "./content.json";

/**
 * All portfolio content lives in content.json — edit that file and redeploy
 * to update the site. There is no backend or database.
 */
export const content = data as {
  profile: Profile;
  projects: Project[];
  skills: SkillGroup[];
  experience: Experience[];
};

/** Resume PDF, served from frontend/public. Replace that file to update it. */
export const RESUME_URL = "/Gautam_Keshri_Resume.pdf";
/** Profile photo, served from frontend/public. Replace that file to update it. */
export const PHOTO_URL = "/gautam-keshri.jpg";
