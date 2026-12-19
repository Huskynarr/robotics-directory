import review from '../../data/open-robots/projects.json' with { type: 'json' };
import activity from '../../data/open-robots/repositories.json' with { type: 'json' };
import { matchesSource } from '../utils/open-robots.js';

export const projectReviewDate = review.checkedAt;
export const projects = review.projects;
export const repositories = activity;

// Keep long notes, URLs and GitHub activity out of the interactive search index.
export function projectSummary(id) {
  const project = projects[id];
  if (!project) return;
  const { hardware, software, modes, support, difficulty, buildCost, languages, resources } =
    project;
  const files = Object.keys(resources || {}).filter((key) => key === 'print' || key === 'bom');
  return { hardware, software, modes, support, difficulty, buildCost, languages, files };
}

export function projectTags(project) {
  if (!project) return [];
  return [
    ...(matchesSource(project, 'open') ? ['open-source'] : []),
    ...(matchesSource(project, 'hardware') ? ['open-hardware'] : []),
    ...(matchesSource(project, 'software') ? ['open-software'] : []),
    ...(project.support || []),
    ...(project.files.includes('print') ? ['3d-printable'] : []),
    ...(project.modes?.includes('build') ? ['diy'] : []),
  ];
}

export function exportProject(id) {
  const project = projects[id];
  if (!project) return;
  return {
    ...project,
    checkedAt: projectReviewDate,
    repositories: project.repositories?.map((name) => ({
      url: `https://github.com/${name}`,
      ...repositories[name],
    })),
  };
}
