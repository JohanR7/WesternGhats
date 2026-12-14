// Mock API responses (MSW). Only requests listed here are faked; everything
// else goes to the real backend untouched.
//
// Example, once the API contract is agreed:
//
//   import { http, HttpResponse, delay } from 'msw/http'
//   import { API_URL } from '../api/config'
//   import { products } from './data/products'
//
//   http.get(`${API_URL}/api/products`, async () => {
//     await delay(500) // simulate network time
//     return HttpResponse.json(products)
//   }),

export const handlers = []
