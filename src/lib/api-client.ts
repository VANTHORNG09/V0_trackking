import axios from 'axios'

const API_URL = '/api'

export const apiClient = {
  async getProducts() {
    const response = await axios.get(`${API_URL}/products`)
    return response.data
  },

  async createOrder(customerEmail: string, customerName: string, items: Array<{productId: number, quantity: number}>) {
    const response = await axios.post(`${API_URL}/orders`, {
      customerEmail,
      customerName,
      items,
    })
    return response.data
  },

  async confirmOrder(orderId: number, paymentIntentId: string) {
    const response = await axios.post(`${API_URL}/orders/confirm`, {
      orderId,
      paymentIntentId,
    })
    return response.data
  },

  async getOrder(orderId: number) {
    const response = await axios.get(`${API_URL}/orders?orderId=${orderId}`)
    return response.data
  },
}
