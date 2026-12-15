import './style.css'
import { createWorld } from './world'

const canvas = document.querySelector<HTMLCanvasElement>('#view')
if (!canvas) throw new Error('缺少画布')
createWorld(canvas)
