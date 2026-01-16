export interface TableBox {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  unit: 'px' | '%';
  tailwindClasses: string;
}

export interface TableData {
  boxes: TableBox[];
  canvasWidth: number;
  canvasHeight: number;
}

export interface TableToolProps {
  initialData?: TableData;
  onChange?: (data: TableData) => void;
}