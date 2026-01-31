const routes = [
  { path: '/', redirect: '/login' },

  {
    path: '/login',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ 
      path: '', 
      name: 'Login',
      component: () => import('pages/LoginPage.vue') 
    }],
  },
  {
    path: '/register',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ 
      path: '', 
      name: 'Register',
      component: () => import('pages/RegisterPage.vue') 
    }],
  },

  {
    path: '/admin',
    component: () => import('layouts/AdminLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        redirect: 'dashboard',
      },
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('pages/admin/DashboardPage.vue'),
      },
      {
        path: 'articles',
        name: 'AdminArticles',
        component: () => import('pages/admin/ArticlesPage.vue'),
      },
      {
        path: 'subscriptions',
        name: 'AdminSubscriptions',
        component: () => import('pages/admin/SubscriptionsPage.vue'),
      },
      {
        path: 'articles/create',
        name: 'AdminArticleCreate',
        component: () => import('pages/admin/ArticleForm.vue'),
      },
      {
        path: 'articles/:id/edit',
        name: 'AdminArticleEdit',
        component: () => import('pages/admin/ArticleForm.vue'),
      },
      {
        path: 'companies/list',
        name: 'AdminCompaniesList',
        component: () => import('pages/admin/companies/AllCompaniesPage.vue'),
      },
      {
        path: 'companies/pending',
        name: 'AdminCompaniesPending',
        component: () => import('pages/admin/companies/PendingCompaniesPage.vue'),
      },
      {
        path: 'profile',
        name: 'AdminProfile',
        component: () => import('pages/admin/ProfilePage.vue'),
      },
    ],
  },

    { path: '/:catchAll(.*)*', name: 'NotFound', component: () => import('pages/ErrorNotFound.vue') },
]

export default routes
