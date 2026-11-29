/** One route per screen, on HTML5 history: debug builds open at `TEMPR_DEV_ROUTE`, a path. */
import { createRouter, createWebHistory } from 'vue-router'

import HomePage from './pages/home/HomePage.vue'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: HomePage },
    { path: '/:unknown(.*)*', redirect: '/' },
  ],
})
