import type { ComponentProps } from 'react'
import type { PagePathPoint } from './PagePathPoint'

/** One authored koi path point (desktop or phone) in percentages of the section that holds it. */
export type PathSpot = ComponentProps<typeof PagePathPoint>

/** The koi path below each painted opening, by page and section. Desktop follows the white of each leaf (the mark column, the band under the strips, the channel of the Work index); phones park in the air between leaves. */
export const KOI_PATHS = {
  about: {
    hero: [{x: 75.0, y: 50.0, at: 0.5, size: 21, heading: 100, phone: [72.0, 96.0], sizePhone: 40, headingPhone: 185}, {x: 69.5, y: 70.0, at: 0.6}, {x: 50.0, y: 56.0, at: 0.36}, {x: 24.0, y: 48.0, at: 0.18}, {x: 17.0, y: 80.0, at: 0.4}, {phone: [16.0, 99.0], atPhone: 0.62}] as PathSpot[],
    bio: [{x: 58.0, y: 82.0, at: 0.55, size: 20}, {phone: [78.0, 95.0], atPhone: 0.62}] as PathSpot[],
    highlights: [{x: 64.0, y: 87.0, at: 0.6}, {phone: [24.0, 96.0], atPhone: 0.62}] as PathSpot[],
    experience: [{x: 13.0, y: 46.0, at: 0.5}, {phone: [78.0, 97.0], atPhone: 0.62}] as PathSpot[],
    skills: [{x: 50.0, y: 88.0, at: 0.6}, {phone: [24.0, 97.0], atPhone: 0.62}] as PathSpot[],
    certifications: [{x: 82.0, y: 66.0, at: 0.5}, {phone: [78.0, 96.0], atPhone: 0.62}] as PathSpot[],
    education: [{phone: [24.0, 94.0], atPhone: 0.62}] as PathSpot[],
    checks: [{x: 50.0, y: 90.0, at: 0.6}, {phone: [78.0, 98.0], atPhone: 0.62}] as PathSpot[],
    ai: [{x: 40.0, y: 80.0, at: 0.55}, {phone: [24.0, 96.0], atPhone: 0.62}] as PathSpot[],
    resume: [{x: 76.0, y: 56.0, at: 0.55}, {phone: [70.0, 86.0], atPhone: 0.74, sizePhone: 26}] as PathSpot[],
  },
  audits: {
    checks: [{x: 12.0, y: 26.0, at: 0.45}, {x: 12.0, y: 58.0, at: 0.5}, {x: 12.0, y: 88.0, at: 0.6}, {phone: [88.0, 22.0], atPhone: 0.5}, {phone: [88.0, 60.0], atPhone: 0.5}, {phone: [84.0, 97.0], atPhone: 0.62}] as PathSpot[],
    audience: [{x: 72.0, y: 72.0, at: 0.55}, {phone: [78.0, 96.0], atPhone: 0.62}] as PathSpot[],
    process: [{x: 50.0, y: 86.0, at: 0.6}, {phone: [24.0, 97.0], atPhone: 0.62}] as PathSpot[],
    proof: [{x: 13.0, y: 62.0, at: 0.5}, {phone: [78.0, 97.0], atPhone: 0.62}] as PathSpot[],
    contact: [{x: 22.0, y: 55.0, at: 0.55}, {phone: [40.0, 88.0], atPhone: 0.76, sizePhone: 26}] as PathSpot[],
  },
  work: {
    index: [{x: 79.3, y: 3.0, at: 0.4, phone: [86.0, 2.0], atPhone: 0.4}, {x: 79.3, y: 20.0, at: 0.5, phone: [86.0, 20.0], atPhone: 0.5}, {x: 79.3, y: 40.0, at: 0.5, phone: [86.0, 40.0], atPhone: 0.5}, {x: 79.3, y: 60.0, at: 0.5, phone: [86.0, 60.0], atPhone: 0.5}, {x: 79.3, y: 80.0, at: 0.5, phone: [86.0, 80.0], atPhone: 0.5}, {x: 79.3, y: 98.0, at: 0.6, phone: [86.0, 98.0], atPhone: 0.6}] as PathSpot[],
  },
  project: {
    facts: [{x: 50.0, y: 58.0, at: 0.6, size: 15}, {x: 62.0, y: 90.0, at: 0.6}, {phone: [76.0, 99.0], atPhone: 0.6, sizePhone: 36}] as PathSpot[],
    recorded: [{x: 88.0, y: 62.0, at: 0.6}, {phone: [26.0, 99.0], atPhone: 0.6}] as PathSpot[],
    links: [{x: 84.0, y: 52.0, at: 0.55}, {phone: [26.0, 99.0], atPhone: 0.6}] as PathSpot[],
    statementLeft: [{x: 66.0, y: 88.0, at: 0.6}, {phone: [74.0, 97.0], atPhone: 0.6}] as PathSpot[],
    statementRight: [{x: 26.0, y: 88.0, at: 0.6}, {phone: [28.0, 97.0], atPhone: 0.6}] as PathSpot[],
    strips: [{x: 50.0, y: 91.0, at: 0.6}, {phone: [72.0, 99.0], atPhone: 0.6}] as PathSpot[],
    seal: [{x: 82.0, y: 84.0, at: 0.6}, {phone: [50.0, 98.0], atPhone: 0.62}] as PathSpot[],
    next: [{x: 44.0, y: 30.0, at: 0.42, size: 18}, {phone: [72.0, 26.0], atPhone: 0.45}] as PathSpot[],
  },
}
