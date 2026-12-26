import {defineConfig} from 'astro/config'
export default defineConfig({
 site:'https://cs2.ramenboy.cc',
 base:process.env.SITE_BASE || '/cs-playbook/',
 output:'static',
 build:{assets:'static'}
})
