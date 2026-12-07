// The version of the app that is live now. The installed Manager app compares it with its own to know when an update is out.
export const dynamic = 'force-static';
export function GET() { return Response.json({ build: process.env.NEXT_PUBLIC_BUILD_ID || 'dev' }); }
