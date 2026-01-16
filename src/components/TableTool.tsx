'use client';

import React, { useState, useRef, useCallback } from 'react';
import { TableBox, TableData, TableToolProps } from '../types';

const DEFAULT_DATA: TableData = {
  boxes: [],
  canvasWidth: 800,
  canvasHeight: 600,
};

export function TableTool({ initialData = DEFAULT_DATA, onChange }: TableToolProps) {
  const [data, setData] = useState<TableData>(initialData);
  const [selectedBox, setSelectedBox] = useState<string | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  const [currentPos, setCurrentPos] = useState({ x: 0, y: 0 });
  const canvasRef = useRef<HTMLDivElement>(null);

  const updateData = useCallback((newData: TableData) => {
    setData(newData);
    onChange?.(newData);
  }, [onChange]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setStartPos({ x, y });
    setCurrentPos({ x, y });
    setIsDrawing(true);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDrawing || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setCurrentPos({ x, y });
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (!isDrawing || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const endX = e.clientX - rect.left;
    const endY = e.clientY - rect.top;

    const width = Math.abs(endX - startPos.x);
    const height = Math.abs(endY - startPos.y);
    const x = Math.min(startPos.x, endX);
    const y = Math.min(startPos.y, endY);

    if (width > 10 && height > 10) { // Minimum size
      const newBox: TableBox = {
        id: `box-${Date.now()}`,
        name: `Box ${data.boxes.length + 1}`,
        x,
        y,
        width,
        height,
        unit: 'px',
        tailwindClasses: 'static',
      };
      updateData({
        ...data,
        boxes: [...data.boxes, newBox],
      });
    }

    setIsDrawing(false);
  };

  const handleBoxClick = (boxId: string) => {
    setSelectedBox(boxId);
  };

  const updateBoxName = (boxId: string, name: string) => {
    const updatedBoxes = data.boxes.map(box =>
      box.id === boxId ? { ...box, name } : box
    );
    updateData({ ...data, boxes: updatedBoxes });
  };

  const updateBoxTailwind = (boxId: string, tailwindClasses: string) => {
    const updatedBoxes = data.boxes.map(box =>
      box.id === boxId ? { ...box, tailwindClasses } : box
    );
    updateData({ ...data, boxes: updatedBoxes });
  };

  const toggleUnit = (boxId: string) => {
    const updatedBoxes = data.boxes.map(box =>
      box.id === boxId ? { ...box, unit: box.unit === 'px' ? '%' as const : 'px' as const } : box
    );
    updateData({ ...data, boxes: updatedBoxes });
  };

  const fmt = (valuePx: number, totalPx: number, unit: 'px' | '%') => {
    if (unit === 'px') return `${valuePx.toFixed(0)}px`;
    const pct = totalPx === 0 ? 0 : (valuePx / totalPx) * 100;
    return `${pct.toFixed(2)}%`;
  };

  return (
    <div className="flex gap-4 p-4">
      {/* Canvas */}
      <div className="flex-1">
        <div
          ref={canvasRef}
          className="relative bg-white border-2 border-gray-300 cursor-crosshair"
          style={{ width: data.canvasWidth, height: data.canvasHeight }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
        >
          {data.boxes.map((box) => (
            <div
              key={box.id}
              className={`absolute border-2 border-blue-500 bg-blue-100 cursor-pointer ${
                selectedBox === box.id ? 'border-red-500 bg-red-100' : ''
              }`}
              style={{
                left: box.x,
                top: box.y,
                width: box.width,
                height: box.height,
              }}
              onClick={() => handleBoxClick(box.id)}
            >
              <div className="absolute -top-6 left-0 text-xs bg-black text-white px-1 rounded">
                {box.name}
              </div>
              <div className="absolute -bottom-6 left-0 text-xs bg-black text-white px-1 rounded">
                {fmt(box.width, data.canvasWidth, box.unit)} × {fmt(box.height, data.canvasHeight, box.unit)} • {box.tailwindClasses || '(no tailwind)'}
              </div>
            </div>
          ))}
          {isDrawing && (
            <div
              className="absolute border-2 border-dashed border-gray-500 bg-gray-200 opacity-50"
              style={{
                left: Math.min(startPos.x, currentPos.x),
                top: Math.min(startPos.y, currentPos.y),
                width: Math.abs(currentPos.x - startPos.x),
                height: Math.abs(currentPos.y - startPos.y),
              }}
            />
          )}
        </div>
      </div>

      {/* Properties Panel */}
      <div className="w-64 space-y-4">
        <h3 className="font-semibold">Properties</h3>
        {selectedBox && (
          <div className="space-y-2">
            <div>
              <label className="block text-sm font-medium">Name</label>
              <input
                type="text"
                value={data.boxes.find(b => b.id === selectedBox)?.name || ''}
                onChange={(e) => updateBoxName(selectedBox, e.target.value)}
                className="w-full px-2 py-1 border rounded"
              />
            </div>
            <div>
              <label className="block text-sm font-medium">Tailwind Classes</label>
              <input
                type="text"
                value={data.boxes.find(b => b.id === selectedBox)?.tailwindClasses || ''}
                onChange={(e) => updateBoxTailwind(selectedBox, e.target.value)}
                className="w-full px-2 py-1 border rounded"
                placeholder="e.g. static, flex, items-center"
              />
            </div>
            <button
              onClick={() => toggleUnit(selectedBox)}
              className="px-3 py-1 bg-blue-500 text-white rounded text-sm"
            >
              Unit: {data.boxes.find(b => b.id === selectedBox)?.unit}
            </button>
          </div>
        )}
        <div>
          <h4 className="font-medium">Boxes ({data.boxes.length})</h4>
          <div className="space-y-1 max-h-40 overflow-y-auto">
            {data.boxes.map((box) => (
              <div
                key={box.id}
                className={`p-2 border rounded cursor-pointer ${
                  selectedBox === box.id ? 'bg-blue-100 border-blue-500' : 'bg-gray-50'
                }`}
                onClick={() => setSelectedBox(box.id)}
              >
                <div className="text-sm font-medium">{box.name}</div>
                <div className="text-xs text-gray-600">
                  {box.width.toFixed(0)}{box.unit} x {box.height.toFixed(0)}{box.unit}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}