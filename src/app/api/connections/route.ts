import { NextResponse } from 'next/server'

export async function GET() {
  return NextResponse.json({
    connections: {
      // YouTube is "connected" when both env vars are present and non-empty
      youtube: !!(process.env.YOUTUBE_API_KEY && process.env.YOUTUBE_CHANNEL_ID),
    },
  })
}
