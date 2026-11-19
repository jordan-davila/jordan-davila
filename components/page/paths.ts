import type { ComponentProps } from 'react'
import type { PagePathPoint } from './PagePathPoint'

/** One authored koi path point (desktop or phone) in percentages of the section that holds it. */
export type PathSpot = ComponentProps<typeof PagePathPoint>

/** The koi path below each painted opening, by page and section. Desktop rests in the free right column and parks in clear bands; phones park in the bands between sections. */
export const KOI_PATHS = {
  about: {
    hero: [{x: 75.0, y: 50.0, at: 0.5, size: 21, heading: 100, phone: [72.0, 96.0], sizePhone: 40, headingPhone: 185}, {x: 69.5, y: 70.0, at: 0.6}, {x: 50.0, y: 56.0, at: 0.36}, {x: 24.0, y: 48.0, at: 0.18}, {x: 17.0, y: 80.0, at: 0.4}, {phone: [16.0, 99.0], atPhone: 0.62}] as PathSpot[],
    bio: [{x: 83.5, y: 21.3, at: 0.51}, {x: 68.8, y: 85.0, at: 0.5, size: 18}] as PathSpot[],
    highlights: [{x: 87.0, y: 51.5, at: 0.5}, {x: 84.2, y: 83.3, at: 0.5}, {phone: [85.3, 73.9], atPhone: 0.85, sizePhone: 25}, {phone: [18.7, 83.9], atPhone: 0.55}] as PathSpot[],
    experience: [{x: 66.7, y: 10.5, at: 0.75}, {x: 36.5, y: 14.6, at: 0.25}, {x: 18.2, y: 60.0, at: 0.5}, {x: 29.5, y: 93.9, at: 0.8}, {phone: [16.0, 7.7], atPhone: 0.2}, {phone: [18.7, 95.1], atPhone: 0.85}] as PathSpot[],
    skills: [{x: 53.3, y: 4.4, at: 0.2}, {x: 77.2, y: 44.8, at: 0.4}, {phone: [85.3, 6.0], atPhone: 0.2}, {phone: [85.3, 93.4], atPhone: 0.85}] as PathSpot[],
    certifications: [{x: 87.7, y: 54.1, at: 0.5}, {phone: [18.7, 9.8], atPhone: 0.45}, {phone: [18.7, 90.7], atPhone: 0.75}] as PathSpot[],
    education: [{x: 88.1, y: 93.7, at: 0.5}, {phone: [85.3, 12.7], atPhone: 0.45}, {phone: [85.3, 86.4], atPhone: 0.7}] as PathSpot[],
    checks: [{x: 88.4, y: 59.0, at: 0.5}, {phone: [18.7, 5.2], atPhone: 0.2}, {phone: [18.7, 94.5], atPhone: 0.85}] as PathSpot[],
    ai: [{x: 91.2, y: 46.5, at: 0.55}, {phone: [85.3, 10.5], atPhone: 0.2}, {phone: [53.3, 90.8], atPhone: 0.45}] as PathSpot[],
  },
  audits: {
    checks: [{phone: [85.3, -1.3], atPhone: 0.6, sizePhone: 25}, {phone: [16.0, 6.0], atPhone: 0.2}, {phone: [16.0, 95.6], atPhone: 0.85}] as PathSpot[],
    audience: [{phone: [85.3, 12.1], atPhone: 0.45}, {phone: [85.3, 89.0], atPhone: 0.75}] as PathSpot[],
    process: [{phone: [16.0, 7.7], atPhone: 0.2}, {phone: [16.0, 92.8], atPhone: 0.85}] as PathSpot[],
    proof: [{phone: [85.3, 13.9], atPhone: 0.3}, {phone: [85.3, 90.2], atPhone: 0.7}] as PathSpot[],
    contact: [{phone: [18.7, 9.2], atPhone: 0.2}] as PathSpot[],
  },
}
