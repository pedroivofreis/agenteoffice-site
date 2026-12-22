import { createApp } from 'vue'
import App from './App.vue'
import './styles.css'
import './telemetry.js'
import { initMetaPixel } from './lib/metaPixel.js'
import { observeSections } from './lib/telemetry.js'

initMetaPixel()

createApp(App).mount('#app')

observeSections(document.querySelectorAll('main > section[id]'))
