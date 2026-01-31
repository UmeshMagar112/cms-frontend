import { route } from 'quasar/wrappers'
import { createRouter, createWebHistory } from 'vue-router'
import routes from './routes'
import { useAuthStore } from 'stores/auth'

export default route(function () {
  const Router = createRouter({
    history: createWebHistory(),
    routes,
  })

  Router.beforeEach((to) => {
    const auth = useAuthStore()

    if (to.meta.requiresAuth && !auth.token) {
      return {
        name: 'Login',
        query: { redirect: to.fullPath } 
      }
    }

    return true
  })

  return Router
})
