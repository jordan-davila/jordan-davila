import type { Section } from '../types'
import { section as chrome } from './chrome'
import { section as colour } from './colour'
import { section as debug } from './debug'
import { section as effects } from './effects'
import { section as ink } from './ink'
import { section as koi } from './koi'
import { section as layout } from './layout'
import { section as leaves } from './leaves'
import { section as motion } from './motion'
import { section as night } from './night'
import { section as preloader } from './preloader'
import { section as scroll } from './scroll'
import { section as transition } from './transition'
import { section as type } from './type'

/** Every section of the tweak bar, in display order. */
export const SECTIONS: Section[] = [type, colour, ink, koi, motion, scroll, night, layout, leaves, effects, chrome, preloader, transition, debug]
