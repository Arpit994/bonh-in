import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);

    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';

    const offset = (page - 1) * limit;

    let query = `
      SELECT 
        id,
        name,
        slug,
        description,
        image,
        status,
        created_at
      FROM categories
    `;

    let countQuery = `
      SELECT COUNT(*) as total 
      FROM categories
    `;

    const params: any[] = [];

    if (search) {
      query += ` 
        WHERE 
          name LIKE ? 
          OR slug LIKE ?
      `;

      countQuery += `
        WHERE 
          name LIKE ? 
          OR slug LIKE ?
      `;

      params.push(`%${search}%`, `%${search}%`);
    }

    query += `
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `;

    const [rows] = await pool.query(query, [
      ...params,
      limit,
      offset,
    ]);

    const [countResult] = await pool.query(countQuery, params);

    return NextResponse.json({
      data: rows,
      total: (countResult as any[])[0].total,
      page,
      limit,
    });

  } catch (error: any) {
    console.error('API Error:', error.message || error);

    return NextResponse.json(
      { error: 'Failed to fetch categories' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const {
      name,
      slug,
      description,
      image,
      status,
    } = body;

    const [result] = await pool.query(
      `
      INSERT INTO categories
      (
        name,
        slug,
        description,
        image,
        status
      )
      VALUES (?, ?, ?, ?, ?)
      `,
      [
        name,
        slug,
        description,
        image,
        status ?? 1,
      ]
    );

    return NextResponse.json({
      success: true,
      id: (result as any).insertId,
    });

  } catch (error: any) {
    console.error(error);

    return NextResponse.json(
      { error: 'Failed to create category' },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();

    const {
      id,
      name,
      slug,
      description,
      image,
      status,
    } = body;

    await pool.query(
      `
      UPDATE categories
      SET
        name = ?,
        slug = ?,
        description = ?,
        image = ?,
        status = ?
      WHERE id = ?
      `,
      [
        name,
        slug,
        description,
        image,
        status,
        id,
      ]
    );

    return NextResponse.json({
      success: true,
    });

  } catch (error: any) {
    console.error(error);

    return NextResponse.json(
      { error: 'Failed to update category' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);

    const id = searchParams.get('id');

    await pool.query(
      'DELETE FROM categories WHERE id = ?',
      [id]
    );

    return NextResponse.json({
      success: true,
    });

  } catch (error: any) {
    console.error(error);

    return NextResponse.json(
      { error: error.message || 'Failed to delete category' },
      { status: 500 }
    );
  }
}