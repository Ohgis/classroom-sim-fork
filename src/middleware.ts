import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(req: NextRequest) {
    const basicAuth = req.headers.get('authorization');

    if (basicAuth) {
        const authValue = basicAuth.split(' ')[1];
        const decodedAuth = Buffer.from(authValue, 'base64').toString('utf-8');
        const [user, pwd] = decodedAuth.split(':');

        const validUser = process.env.BASIC_AUTH_USER?.trim();
        const validPass = process.env.BASIC_AUTH_PASSWORD?.trim();

        if (validUser && validPass && user.trim() === validUser && pwd.trim() === validPass) {
            return NextResponse.next();
        }
    }

    // On Vercel, if env vars are missing, we should still prompt or at least throw an error 
    // rather than failing open if we expected this to be a secure deployment.
    // To allow local dev to fail open, we check if we are in development, but on Vercel we enforce.
    if (!process.env.BASIC_AUTH_USER || !process.env.BASIC_AUTH_PASSWORD) {
        if (process.env.NODE_ENV === 'development') {
            return NextResponse.next();
        }
        // If in production and vars are missing, still require auth to fail secure.
    }

    return new NextResponse('Auth Required', {
        status: 401,
        headers: {
            'WWW-Authenticate': 'Basic realm="Secure Area"',
        },
    });
}

export const config = {
    // Basic Auth applies to all paths except Next.js specific static files and images
    matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
