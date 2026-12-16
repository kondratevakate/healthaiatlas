import {createRoot} from 'react-dom/client'
import {MotionConfig} from 'framer-motion'
import {HeroDiagram} from '../src/components/home/HeroDiagram'
createRoot(document.getElementById('ecosystem')).render(
  <MotionConfig reducedMotion="user"><HeroDiagram /></MotionConfig>
)
