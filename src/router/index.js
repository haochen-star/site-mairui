import Vue from 'vue'
import VueRouter from 'vue-router'
import Layout from '@/layout/index.vue'
Vue.use(VueRouter)

const routes = [
  {
    path: '/',
    name: 'Layout',
    component: Layout,
    redirect: '/home',
    children: [
      {
        path: 'home',
        name: 'Home',
        meta: {
          title: '首页'
        },
        component: () => import('@/views/Home')
      },
      {
        path: 'about',
        name: 'About',
        meta: {
          title: '关于我们'
        },
        component: () => import('@/views/About')
      },
      {
        path: 'service',
        name: 'Service',
        meta: {
          title: '检测服务'
        },
        component: () => import('@/views/Service'),
        children: [
          {
            path: ':tabType/:title/:name',
            name: 'ServiceDetail',
            meta: {
              title: '检测服务详情'
            },
            component: () => import('@/views/ServiceDetail')
          }
        ]
      },
      {
        path: 'product',
        name: 'Product',
        meta: {
          title: '产品中心'
        },
        component: () => import('@/layout/PruductLayout'),
        children: [
          {
            path: '',
            name: 'ProductList',
            meta: {
              title: '产品中心列表'
            },
            component: () => import('@/views/Product')
          },
          {
            path: ':name',
            name: 'ProductDetail',
            meta: {
              title: '产品中心详情'
            },
            component: () => import('@/views/ProductDetail')
          }
        ]
      },
    ]
  }
]

const router = new VueRouter({
  routes
})

router.beforeEach((to, from, next) => {
  if (to.meta.title) {
    document.title = `杭州浮蝣生物科技有限公司-${to.meta.title}`
  } else {
    document.title = '杭州浮蝣生物科技有限公司'
  }
  next()
})

export default router
