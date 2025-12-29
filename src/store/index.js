import Vue from 'vue'
import Vuex from 'vuex'
import serviceData from './modules/serviceData'

Vue.use(Vuex)

export default new Vuex.Store({
  modules: {
    serviceData,
  },
  state: {},
  mutations: {},
  actions: {}
})
