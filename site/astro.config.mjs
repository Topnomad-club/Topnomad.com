import {defineConfig} from 'astro/config'
import tailwindcss from '@tailwindcss/vite'
export default defineConfig({site:'https://www.topnomads.com', output:'static', vite:{plugins:[tailwindcss()]}})
