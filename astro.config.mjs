import {defineConfig} from 'astro/config'
export default defineConfig({
 site:'https://hubery258.github.io',
 base:process.env.SITE_BASE || '/cs-playbook/',
 output:'static',
 build:{assets:'static'}
})
