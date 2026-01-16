'use client';

import React from 'react';
import { TableTool } from './TableTool';
import type { TableData } from '../types';

export default function TableToolDemo() {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Interactive Table Drawing Tool</h2>
      <p className="text-sm text-gray-600">
        Draw tables by clicking and dragging on the canvas. Click on boxes to select and edit them.
      </p>
      <TableTool
        initialData={{
          boxes: [],
          canvasWidth: 800,
          canvasHeight: 600,
        }}
        onChange={(data: TableData) => console.log('Table data changed:', data)}
      />
    </div>
  );
}