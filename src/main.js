import { createApp } from 'vue'
import App from './App.vue'
import './styles.css'
import { initMetaPixel } from './lib/metaPixel.js'

initMetaPixel()

createApp(App).mount('#app')
