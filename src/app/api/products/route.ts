import { NextResponse } from 'next/server'
import axios from 'axios'

export async function GET() {
  try {
    const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api'
    const response = await axios.get(`${backendUrl}/products`)
    return NextResponse.json(response.data)
  } catch (error) {
    console.error('Error fetching products:', error)
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 })
  }
}
