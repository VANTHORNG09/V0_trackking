import { NextResponse, NextRequest } from 'next/server'
import axios from 'axios'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { orderId, paymentIntentId } = body
    
    if (!orderId || !paymentIntentId) {
      return NextResponse.json({ error: 'Missing orderId or paymentIntentId' }, { status: 400 })
    }
    
    const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api'
    const response = await axios.post(
      `${backendUrl}/orders/${orderId}/confirm?paymentIntentId=${paymentIntentId}`
    )
    
    return NextResponse.json(response.data)
  } catch (error) {
    console.error('Error confirming order:', error)
    return NextResponse.json({ error: 'Failed to confirm order' }, { status: 500 })
  }
}
