import { NextRequest, NextResponse } from 'next/server'
import { setStoredPdf } from '@/lib/pdf-store'
import { getErrorMessage } from '@/lib/gemini'

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const file = formData.get('file')

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: 'No file part in the request' },
        { status: 400 }
      )
    }

    if (!file.name) {
      return NextResponse.json(
        { error: 'No selected file' },
        { status: 400 }
      )
    }

    const isPdf =
      file.type === 'application/pdf' ||
      file.name.toLowerCase().endsWith('.pdf')

    if (!isPdf) {
      return NextResponse.json(
        { error: 'File type not allowed. Please upload a PDF file.' },
        { status: 400 }
      )
    }

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    if (buffer.length === 0) {
      return NextResponse.json(
        { error: 'Uploaded PDF file is empty.' },
        { status: 400 }
      )
    }

    const base64 = buffer.toString('base64')

    setStoredPdf({
      filename: file.name,
      base64,
      size: buffer.length,
      uploadedAt: Date.now(),
    })

    return NextResponse.json(
      {
        message: 'File uploaded and chatbot initialized successfully',
        info: {
          filename: file.name,
          content_length: buffer.length,
          char_count: buffer.length,
        },
      },
      { status: 200 }
    )
  } catch (error) {
    return NextResponse.json(
      { error: `AI Initialization Error: ${getErrorMessage(error)}` },
      { status: 500 }
    )
  }
}
