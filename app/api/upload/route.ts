import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const userId = formData.get('userId') as string | null;
    const title = formData.get('title') as string | null;
    const description = formData.get('description') as string | null;
    const activityType = formData.get('type') as string | null;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    const fileName = file.name.toLowerCase();
    if (!fileName.endsWith('.gpx') && !fileName.endsWith('.fit')) {
      return NextResponse.json(
        { error: 'Only GPX and FIT files are supported' },
        { status: 400 }
      );
    }

    const content = await file.text();

    // Return the parsed content to the client.
    // The client will handle Firestore writes since Firebase client SDK
    // handles auth context on the client side.
    return NextResponse.json({
      success: true,
      data: {
        content,
        fileName: file.name,
        fileSize: file.size,
        userId,
        title: title || file.name.replace(/\.(gpx|fit)$/i, ''),
        description: description || '',
        type: activityType || 'run',
      },
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Failed to process file' },
      { status: 500 }
    );
  }
}
